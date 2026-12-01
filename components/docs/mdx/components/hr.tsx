import React from "react";

import styles from "@/components/docs/mdx/docs-page.module.css";

export const Hr = (props: React.ComponentProps<"hr">) => <hr className={styles.rule} {...props} />;
