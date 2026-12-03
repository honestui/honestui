"use client";

import { useBrand } from "@/components/teams/brand";
import styles from "@/components/teams/teams.module.css";

export const ROWS = [
  { product: "Trail Jacket", now: "$120.00", next: "$132.00" },
  { product: "Merino Base Layer", now: "$68.00", next: "$74.80" },
  { product: "Summit Pack", now: "$145.00", next: "$159.50" },
  { product: "Gift Card", now: "$50.00", next: "$55.00" },
];

/** The screen as a team might send it: browser defaults, and a success message that isn't true. */
export function OldScreen() {
  return (
    <div className={styles.old}>
      <div className={styles.screenHead}>
        <p className={styles.oldTitle}>Bulk edit</p>
        <p className={styles.oldMeta}>48 products selected</p>
      </div>
      <ul className={styles.oldList}>
        {ROWS.map((row) => (
          <li key={row.product}>
            <span className={styles.oldBox}>✓</span>
            {row.product}
          </li>
        ))}
        <li className={styles.oldMore}>…and 44 more</li>
      </ul>
      <div className={styles.screenSide}>
        <div className={styles.oldField}>
          <span>Price change (%)</span>
          <span className={styles.oldInput}>10</span>
        </div>
        <p className={styles.oldButton}>Apply to all</p>
        <p className={styles.oldToast}>✓ Prices updated.</p>
      </div>
    </div>
  );
}

/** The same screen rebuilt: a review before anything is saved, and a result that names each failure. */
export function NewScreen() {
  const { brand } = useBrand();
  return (
    <div className={styles.new}>
      <div className={styles.screenHead}>
        <div className={styles.newBrand}>
          <span className={styles.newMark}>{brand.mark}</span>
          {brand.name}
        </div>
        <p className={styles.newTitle}>Review 48 price changes</p>
        <p className={styles.newMeta}>
          +10% to price. Nothing changes until you apply.
        </p>
      </div>
      <div className={styles.newTable}>
        <p className={styles.newHead}>
          <span>Product</span>
          <span>Now</span>
          <span>After</span>
        </p>
        {ROWS.map((row) => (
          <p key={row.product}>
            <span>{row.product}</span>
            <span className={styles.newWas}>{row.now}</span>
            <span className={styles.newIs}>{row.next}</span>
          </p>
        ))}
        <p className={styles.newMore}>And 44 more</p>
      </div>
      <div className={styles.screenSide}>
        <div className={styles.newActions}>
          <span className={styles.newButton}>Apply 48 changes</span>
          <span className={styles.newGhost}>Cancel</span>
        </div>
        <div className={styles.newResult}>
          <p>
            <strong>46 of 48 updated. 2 failed:</strong>
          </p>
          <p>
            <strong>Summit Pack.</strong> Price is locked by an active
            promotion.
          </p>
          <p>
            <strong>Gift Card.</strong> Fixed-price items can’t be changed.
          </p>
        </div>
      </div>
    </div>
  );
}
