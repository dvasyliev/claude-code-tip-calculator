"use client";

import { useState } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import styles from "./page.module.css";
import { DEFAULTS } from "@/types/tip-state";
import { formatCurrency } from "@/utils/format";
import { splitItems, withTip } from "@/utils/split-items";
import {
  tipFormSchema,
  itemListSchema,
  billValueSchema,
  tipValueSchema,
  peopleValueSchema,
  type TipForm,
} from "@/utils/validation";
import { useTipCalculator } from "@/hooks/useTipCalculator";
import { FieldInput } from "@/components/field-input/field-input";
import { ComputedField } from "@/components/computed-field/computed-field";
import { SplitSection } from "@/components/split-section/split-section";
import { HistoryList } from "./history/history-list";
import { useHistory } from "./history/use-history";

const FORM_DEFAULTS: TipForm = { ...DEFAULTS, items: [] };
const itemPriceSchema = itemListSchema.element.shape.price;

const everyone = (people: number) =>
  Array.from({ length: people }, (_, i) => i + 1);

function App() {
  const { control, setValue, reset, register } = useForm<TipForm>({
    resolver: zodResolver(tipFormSchema),
    defaultValues: FORM_DEFAULTS,
  });
  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const [bill, tip, people, items] = useWatch({
    control,
    name: ["bill", "tip", "people", "items"],
  });
  const [splitOpen, setSplitOpen] = useState(false);

  const peopleCount = Math.max(1, parseInt(people) || 1);
  const itemsBill =
    items.reduce(
      (sum, item) => sum + Math.round((parseFloat(item.price) || 0) * 100),
      0,
    ) / 100;
  const noItems = splitOpen && items.length === 0;

  const { tipAmount, total } = useTipCalculator(
    splitOpen ? itemsBill.toFixed(2) : bill,
    tip,
    people,
  );

  // Cents owed per person, tip included; extra people from unblurred input are cut.
  const owed = withTip(
    splitItems(items, peopleCount),
    parseFloat(tip) || 0,
  ).slice(0, peopleCount);

  const { entries, add, clear } = useHistory();

  const handleSave = () => {
    if (splitOpen) {
      add({
        bill: itemsBill,
        tip: parseFloat(tip) || 0,
        people: peopleCount,
        totalPerPerson:
          owed.reduce((sum, cents) => sum + cents, 0) / peopleCount / 100,
        items,
      });
      return;
    }
    add({
      bill: parseFloat(bill) || 0,
      tip: parseFloat(tip) || 0,
      people: 1,
      totalPerPerson: total,
    });
  };

  const handleReset = () => {
    reset(FORM_DEFAULTS);
    setSplitOpen(false);
  };

  // Drops people above the new count from every item; an empty item goes back to everyone.
  const pruneSharers = (count: number) => {
    items.forEach((item, i) => {
      const kept = item.sharedBy.filter((person) => person <= count);
      if (kept.length === item.sharedBy.length) return;
      setValue(`items.${i}.sharedBy`, kept.length ? kept : everyone(count));
    });
  };

  const toggleSharer = (index: number, person: number) => {
    const shared = items[index].sharedBy;
    if (!shared.includes(person)) {
      setValue(`items.${index}.sharedBy`, [...shared, person]);
    } else if (shared.length > 1) {
      setValue(
        `items.${index}.sharedBy`,
        shared.filter((p) => p !== person),
      );
    }
  };

  return (
    <div className={styles.page}>
      <h1 className={styles["page-title"]}>Tip Calculator</h1>
      <div className={styles.card}>
        <div className={styles["split-row"]}>
          {splitOpen ? (
            <ComputedField label="Bill" value={formatCurrency(itemsBill)} />
          ) : (
            <Controller
              control={control}
              name="bill"
              render={({ field }) => (
                <FieldInput
                  label="Bill"
                  value={field.value}
                  type="text"
                  inputMode="decimal"
                  onChange={(e) => {
                    if (
                      tipFormSchema.shape.bill.safeParse(e.target.value).success
                    )
                      field.onChange(e.target.value);
                  }}
                  onBlur={() => {
                    setValue("bill", billValueSchema.parse(field.value));
                    field.onBlur();
                  }}
                />
              )}
            />
          )}
          <Controller
            control={control}
            name="tip"
            render={({ field }) => (
              <FieldInput
                label="Tip"
                value={field.value}
                type="number"
                min="0"
                max="100"
                onChange={(e) => {
                  if (tipFormSchema.shape.tip.safeParse(e.target.value).success)
                    field.onChange(e.target.value);
                }}
                onBlur={() => {
                  setValue("tip", tipValueSchema.parse(field.value));
                  field.onBlur();
                }}
              />
            )}
          />
        </div>

        <div className={styles["split-row"]}>
          <ComputedField label="Tip amount" value={formatCurrency(tipAmount)} />
          <ComputedField label="Total" value={formatCurrency(total)} />
        </div>

        <div className={styles.divider} />

        <SplitSection
          label="Are you splitting the bill?"
          open={splitOpen}
          onToggle={() => setSplitOpen((o) => !o)}
        >
          <Controller
            control={control}
            name="people"
            render={({ field }) => (
              <FieldInput
                label="Number of people"
                value={field.value}
                type="number"
                min="2"
                max="50"
                onChange={(e) => {
                  if (
                    tipFormSchema.shape.people.safeParse(e.target.value).success
                  )
                    field.onChange(e.target.value);
                }}
                onBlur={() => {
                  const normalized = peopleValueSchema.parse(field.value);
                  setValue("people", normalized);
                  pruneSharers(Number(normalized));
                  field.onBlur();
                }}
              />
            )}
          />

          <ul className={styles.items}>
            {fields.map((field, index) => (
              <li
                key={field.id}
                role="group"
                aria-label={`Item ${index + 1}`}
                className={styles.item}
              >
                <div className={styles["item-row"]}>
                  <input
                    className={styles["item-input"]}
                    aria-label="Item name"
                    maxLength={40}
                    {...register(`items.${index}.name`)}
                  />
                  <Controller
                    control={control}
                    name={`items.${index}.price`}
                    render={({ field: price }) => (
                      <input
                        className={`${styles["item-input"]} ${styles["item-price"]}`}
                        aria-label="Item price"
                        inputMode="decimal"
                        value={price.value}
                        onChange={(e) => {
                          if (itemPriceSchema.safeParse(e.target.value).success)
                            price.onChange(e.target.value);
                        }}
                        onBlur={() => {
                          setValue(
                            `items.${index}.price`,
                            billValueSchema.parse(price.value),
                          );
                          price.onBlur();
                        }}
                      />
                    )}
                  />
                  <button
                    type="button"
                    className={styles["remove-btn"]}
                    onClick={() => remove(index)}
                  >
                    Remove item
                  </button>
                </div>
                <div className={styles.sharers}>
                  {everyone(peopleCount).map((person) => (
                    <label key={person} className={styles.sharer}>
                      <input
                        type="checkbox"
                        checked={
                          items[index]?.sharedBy.includes(person) ?? false
                        }
                        onChange={() => toggleSharer(index, person)}
                      />
                      Person {person}
                    </label>
                  ))}
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={styles["add-btn"]}
            onClick={() =>
              append({
                name: "",
                price: "0.00",
                sharedBy: everyone(peopleCount),
              })
            }
          >
            Add item
          </button>

          {noItems ? (
            <p className={styles.empty}>Add an item to split the bill</p>
          ) : (
            owed.map((cents, i) => (
              <ComputedField
                key={i}
                label={`Person ${i + 1} owes`}
                value={formatCurrency(cents / 100)}
              />
            ))
          )}
        </SplitSection>

        <div className={styles.actions}>
          <button
            className={styles["save-btn"]}
            onClick={handleSave}
            disabled={noItems}
          >
            Save
          </button>
          <button className={styles["reset-btn"]} onClick={handleReset}>
            Reset
          </button>
        </div>
      </div>
      <HistoryList entries={entries} onClear={clear} />
    </div>
  );
}

export default App;
