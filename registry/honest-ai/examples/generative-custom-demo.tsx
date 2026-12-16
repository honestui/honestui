"use client";

import * as React from "react";
import { z } from "zod/v4";
import { ArrowRight, Check, Package, RotateCcw, Truck } from "honestui/icons";
import { cn } from "@/lib/utils";
import { Badge } from "@/registry/default/ui/badge";
import { Button } from "@/registry/default/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/registry/default/ui/card";
import { defineComponent, honestLibrary, Renderer } from "@/registry/honest-ai/generative";

const stages = ["Preparing", "In transit", "Delivered"] as const;
const delivery = z.object({
  reference: z.string(),
  status: z.enum(stages),
  detail: z.string(),
});

const DeliveryStatus = defineComponent({
  name: "DeliveryStatus",
  description: "A delivery summary supplied by the application",
  props: delivery,
  component: ({ props }) => {
    const current = stages.indexOf(props.status);
    return (
      <Card className="gap-5 rounded-[var(--hui-radius-4)] border-[var(--hui-color-border-base-secondary)] py-5 shadow-[var(--hui-shadow-feather)]">
        <CardHeader className="flex flex-wrap items-center justify-between gap-2 px-5">
          <CardTitle className="text-[16px] leading-[1.375] font-semibold tracking-[-0.02em]">
            {props.reference}
          </CardTitle>
          <Badge variant={current === 2 ? "success" : current === 1 ? "info" : "secondary"}>
            {props.status}
          </Badge>
        </CardHeader>
        <CardContent className="grid gap-5 px-5">
          <ol aria-label="Shipment progress" className="m-0 grid list-none grid-cols-3 p-0">
            {stages.map((stage, index) => {
              const Icon = index === 0 ? Package : index === 1 ? Truck : Check;
              return (
                <li
                  key={stage}
                  aria-current={index === current ? "step" : undefined}
                  className="relative flex min-w-0 flex-col items-center gap-2"
                >
                  {index > 0 && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute end-[calc(50%+1.25rem)] top-4 h-0.5 w-[calc(100%-2.5rem)] rounded-full",
                        index <= current
                          ? "bg-[var(--hui-accent-9)]"
                          : "bg-[var(--hui-color-border-base-secondary)]",
                      )}
                    />
                  )}
                  <span
                    className={cn(
                      "grid size-8 place-items-center rounded-full",
                      index === current
                        ? "bg-[var(--hui-accent-9)] text-[var(--hui-color-foreground-accent-emphasis)]"
                        : index < current
                          ? "bg-[var(--hui-accent-3)] text-[var(--hui-accent-11)]"
                          : "bg-[var(--hui-color-background-neutral-primary)] text-muted-foreground",
                    )}
                  >
                    <Icon aria-hidden="true" className="size-[17px]" />
                  </span>
                  <span
                    className={cn(
                      "text-center text-[13px] leading-[18px] [overflow-wrap:anywhere]",
                      index === current ? "font-semibold" : "text-muted-foreground",
                    )}
                  >
                    {stage}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="m-0 border-t border-[var(--hui-color-border-base-primary)] pt-4 text-sm leading-[1.5] text-pretty text-[var(--hui-color-foreground-base-secondary)]">
            {props.detail}
          </p>
        </CardContent>
      </Card>
    );
  },
});

export const deliveryLibrary = honestLibrary.extend({ components: { add: [DeliveryStatus] } });

const updates = [
  "The Portland store packed your parcel. The carrier will pick it up this afternoon.",
  "Your parcel left Portland this morning. Delivery is expected on Friday.",
  "Your parcel arrived at the front desk on Friday at 10:24 AM.",
];
function shipment(index: number) {
  return `root = Stack([DeliveryStatus("Example shipment 1042", "${stages[index]}", ${JSON.stringify(updates[index])})])`;
}
export const customProgram = shipment(1);

export default function GenerativeCustomDemo() {
  const [index, setIndex] = React.useState(1);
  const last = index === stages.length - 1;
  return (
    <div
      data-hui-ai=""
      data-slot="generative-custom-demo"
      className="grid w-full max-w-[29rem] min-w-0 gap-3 p-3"
    >
      <div aria-live="polite" aria-atomic="true">
        <Renderer library={deliveryLibrary} response={shipment(index)} />
      </div>
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 ps-1">
        <code className="font-mono text-xs text-muted-foreground">DeliveryStatus</code>
        <Button size="sm" variant="outline" onClick={() => setIndex(last ? 0 : index + 1)}>
          {last ? "Start over" : "Next update"}
          {last ? <RotateCcw aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
        </Button>
      </div>
    </div>
  );
}
