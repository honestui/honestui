import type { ReactNode } from "react"

/**
 * A fixture renders one React component in every combination of the props
 * that change its classes. The capture script reads the classes React puts on
 * each part and writes them as plain CSS rules, so the HTML layer is derived
 * from the components and never copied by hand.
 */

export type AxisValue = string | boolean

export interface AxisOptions {
  /** Every value the prop takes. The first value is the default. */
  values: readonly AxisValue[]
  /**
   * The part whose attribute or modifier class selects the value in HTML.
   * Defaults to the first part the fixture renders.
   */
  on?: string
  /**
   * The HTML attribute that selects the value. Defaults to `data-<axis>`.
   * Use a native attribute, such as `type`, when one already carries it.
   */
  attr?: string
  /** Set to false when the attribute alone selects the value. */
  modifier?: boolean
}

export type Axis = readonly AxisValue[] | AxisOptions

export interface FixtureGroup<A extends Record<string, Axis> = Record<string, Axis>> {
  /** Props that change classes. Each is rendered in every combination. */
  axes?: A
  /** Render the component with the given axis values. Open every popup. */
  render: (values: { [K in keyof A]: AxisValue }) => ReactNode
  /** Names for elements that carry classes but no `data-slot`. */
  parts?: Record<string, string>
  /** Elements to leave out, with everything inside them. */
  ignore?: readonly string[]
}

export interface Fixture extends FixtureGroup {
  /** Registry name of the component, such as `button`. */
  name: string
  /** Further renders, for parts that cannot share one tree with the first. */
  groups?: readonly FixtureGroup[]
  /**
   * Custom element that carries the behavior, if the component needs one.
   * Its tag matches the root part's rules without a class.
   */
  element?: string
}

export function fixture<A extends Record<string, Axis>>(
  definition: Omit<Fixture, keyof FixtureGroup> &
    FixtureGroup<A> & { groups?: readonly FixtureGroup[] }
): Fixture {
  return definition as unknown as Fixture
}

/**
 * Stands in for a component root that renders no element of its own, such as
 * Dialog or Select. In HTML that root is a real element, so popups can read
 * the attributes set on it. Content that React moves into a portal is written
 * back inside this element.
 */
export function Root({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div data-slot={name} data-hui-root="" style={{ display: "contents" }}>
      {children}
    </div>
  )
}

/**
 * Props for a component that belongs to another fixture, such as a Button in
 * a card. The capture script leaves its classes alone and the reference
 * markup names it by its own class.
 */
export function use(component: string, props: Record<string, string> = {}) {
  const attributes: Record<string, string> = { "data-hui-use": component }
  for (const [key, value] of Object.entries(props)) attributes[`data-${key}`] = value
  return { ...props, ...attributes }
}
