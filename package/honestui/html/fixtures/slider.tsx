import { Slider, SliderValue } from "@/registry/default/ui/slider"

import { fixture } from "../fixture"

export default fixture({
  name: "slider",
  element: "hui-slider",
  axes: {
    size: { values: ["large", "small"], on: "slider", attr: "data-size" },
    orientation: { values: ["horizontal", "vertical"], on: "slider", attr: "data-orientation", modifier: false },
    // The root sizes itself only when it has no children. No attribute marks that in React.
    children: { values: [false, true], on: "slider" },
    showValue: { values: [true, "active"], on: "slider", attr: "data-show-value", modifier: false },
    marks: { values: [false, true], on: "slider" },
  },
  render: ({ size, orientation, children, showValue, marks }) => (
    <Slider size={size as never} orientation={orientation as never} defaultValue={40} showValue={showValue as never} marks={marks ? [{ value: 0, label: "Low" }] : undefined}>
      {children ? <SliderValue /> : null}
    </Slider>
  ),
})
