import {
	type CSSProperties,
	type MouseEventHandler,
	memo,
	type ReactNode,
	type TransitionEventHandler,
	useCallback,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import type { GooeyButton, GooeyState, GooeyStyles } from "./toast-gooey-types";
import "./toast-gooey.css";
import {
	ArrowRight,
	Check,
	CircleAlert,
	LifeBuoy,
	LoaderCircle,
	X,
} from "./toast-gooey-icons";

/* --------------------------------- Config --------------------------------- */

const HEIGHT = 40;
const WIDTH = 350;
const DEFAULT_ROUNDNESS = 18;
const BLUR_RATIO = 0.5;
const PILL_PADDING = 10;
const MIN_EXPAND_RATIO = 2.25;
const SWAP_COLLAPSE_MS = 200;
const HEADER_EXIT_MS = 150;

type State = GooeyState;

interface View {
	title?: string;
	description?: ReactNode | string;
	state: State;
	icon?: ReactNode | null;
	styles?: GooeyStyles;
	button?: GooeyButton;
	fill?: string;
}

interface GooeyProps {
	id: string;
	fill?: string;
	state?: State;
	title?: string;
	description?: ReactNode | string;
	position?: "left" | "center" | "right";
	expand?: "top" | "bottom";
	className?: string;
	icon?: ReactNode | null;
	styles?: GooeyStyles;
	button?: GooeyButton;
	roundness?: number;
	exiting?: boolean;
	autoExpandDelayMs?: number;
	autoCollapseDelayMs?: number;
	canExpand?: boolean;
	interruptKey?: string;
	refreshKey?: string;
	onMouseEnter?: MouseEventHandler<HTMLDivElement>;
	onMouseLeave?: MouseEventHandler<HTMLDivElement>;
	onDismiss?: () => void;
}

/* ---------------------------------- Icons --------------------------------- */

const STATE_ICON: Record<State, ReactNode> = {
	success: <Check />,
	loading: <LoaderCircle data-gooey-icon="spin" aria-hidden="true" />,
	error: <X />,
	warning: <CircleAlert />,
	info: <LifeBuoy />,
	action: <ArrowRight />,
};

/* ----------------------------- Memoised Defs ------------------------------ */
const GooeyDefs = memo(function GooeyDefs({
	filterId,
	blur,
}: {
	filterId: string;
	blur: number;
}) {
	return (
		<defs>
			<filter
				id={filterId}
				x="-20%"
				y="-20%"
				width="140%"
				height="140%"
				colorInterpolationFilters="sRGB"
			>
				<feGaussianBlur in="SourceGraphic" stdDeviation={blur} result="blur" />
				<feColorMatrix
					in="blur"
					mode="matrix"
					values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -10"
					result="goo"
				/>
				<feComposite in="SourceGraphic" in2="goo" operator="atop" />
			</filter>
		</defs>
	);
});

/* ------------------------------- Component -------------------------------- */

export const Gooey = memo(function Gooey({
	id,
	fill,
	state = "success",
	// Only the fallback state name is capitalized; supplied titles keep their casing.
	title = state.charAt(0).toUpperCase() + state.slice(1),
	description,
	position = "left",
	expand = "bottom",
	className,
	icon,
	styles,
	button,
	roundness,
	exiting = false,
	autoExpandDelayMs,
	autoCollapseDelayMs,
	canExpand,
	interruptKey,
	refreshKey,
	onMouseEnter,
	onMouseLeave,
	onDismiss,
}: GooeyProps) {
	const next: View = useMemo(
		() => ({ title, description, state, icon, styles, button, fill }),
		[title, description, state, icon, styles, button, fill],
	);

	const [view, setView] = useState<View>(next);
	const [applied, setApplied] = useState(refreshKey);
	const [isExpanded, setIsExpanded] = useState(false);
	const [ready, setReady] = useState(false);
	const [pillWidth, setPillWidth] = useState(0);
	const [headerHeight, setHeaderHeight] = useState(HEIGHT);
	const [width, setWidth] = useState(WIDTH);
	const [contentHeight, setContentHeight] = useState(0);
	const hasDesc = Boolean(view.description) || Boolean(view.button);
	const isLoading = view.state === "loading";
	const open = hasDesc && isExpanded && !isLoading;
	const allowExpand = isLoading
		? false
		: (canExpand ?? (!interruptKey || interruptKey === id));

	const headerKey = `${view.state}-${view.title}`;
	const filterId = `gooey-gooey-${id}`;
	const resolvedRoundness = Math.max(0, roundness ?? DEFAULT_ROUNDNESS);
	const blur = resolvedRoundness * BLUR_RATIO;

	const headerRef = useRef<HTMLDivElement>(null);
	const contentRef = useRef<HTMLDivElement>(null);
	const headerExitRef = useRef<number | null>(null);
	const autoExpandRef = useRef<number | null>(null);
	const autoCollapseRef = useRef<number | null>(null);
	const swapTimerRef = useRef<number | null>(null);
	const lastRefreshKeyRef = useRef(refreshKey);
	const pendingRef = useRef<{ key?: string; payload: View } | null>(null);
	const [headerLayer, setHeaderLayer] = useState<{
		current: { key: string; view: View };
		prev: { key: string; view: View } | null;
	}>({ current: { key: headerKey, view }, prev: null });

	/* ------------------------------ Measurements ------------------------------ */

	const innerRef = useRef<HTMLDivElement>(null);

	// biome-ignore lint/correctness/useExhaustiveDependencies: headerLayer.current.key is used to force a re-render
	useLayoutEffect(() => {
		const el = innerRef.current;
		const header = headerRef.current;
		if (!el || !header) return;
		// Measure the current text layer independently of the animated pill.
		const measure = () => {
			const style = getComputedStyle(header);
			const px = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
			const py = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
			setPillWidth(el.scrollWidth + px + PILL_PADDING);
			setHeaderHeight(Math.max(HEIGHT, Math.ceil(el.scrollHeight + py)));
		};
		measure();
		let rafId = 0;
		const ro = new ResizeObserver(() => {
			cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(measure);
		});
		ro.observe(el);
		return () => {
			cancelAnimationFrame(rafId);
			ro.disconnect();
		};
	}, [headerLayer.current.key]);

	useLayoutEffect(() => {
		if (!hasDesc) {
			setContentHeight(0);
			return;
		}
		const el = contentRef.current;
		if (!el) return;
		const measure = () => {
			const h = el.scrollHeight;
			setContentHeight((prev) => (prev === h ? prev : h));
		};
		measure();
		let rafId = 0;
		const ro = new ResizeObserver(() => {
			cancelAnimationFrame(rafId);
			rafId = requestAnimationFrame(measure);
		});
		ro.observe(el);
		return () => {
			cancelAnimationFrame(rafId);
			ro.disconnect();
		};
	}, [hasDesc]);

	useEffect(() => {
		const raf = requestAnimationFrame(() => setReady(true));
		return () => cancelAnimationFrame(raf);
	}, []);

	useLayoutEffect(() => {
		setHeaderLayer((state) => {
			if (state.current.key === headerKey) {
				if (state.current.view === view) return state;
				return { ...state, current: { key: headerKey, view } };
			}
			return {
				prev: state.current,
				current: { key: headerKey, view },
			};
		});
	}, [headerKey, view]);

	useEffect(() => {
		if (!headerLayer.prev) return;
		if (headerExitRef.current) {
			clearTimeout(headerExitRef.current);
		}
		headerExitRef.current = window.setTimeout(() => {
			headerExitRef.current = null;
			setHeaderLayer((state) => ({ ...state, prev: null }));
		}, HEADER_EXIT_MS);
		return () => {
			if (headerExitRef.current) {
				clearTimeout(headerExitRef.current);
				headerExitRef.current = null;
			}
		};
	}, [headerLayer.prev]);

	/* ----------------------------- Refresh logic ------------------------------ */

	useEffect(() => {
		if (refreshKey === undefined) {
			setView(next);
			setApplied(undefined);
			pendingRef.current = null;
			lastRefreshKeyRef.current = refreshKey;
			return;
		}

		if (lastRefreshKeyRef.current === refreshKey) return;
		lastRefreshKeyRef.current = refreshKey;

		if (swapTimerRef.current) {
			clearTimeout(swapTimerRef.current);
			swapTimerRef.current = null;
		}

		if (open) {
			pendingRef.current = { key: refreshKey, payload: next };
			setIsExpanded(false);
			swapTimerRef.current = window.setTimeout(() => {
				swapTimerRef.current = null;
				const pending = pendingRef.current;
				if (!pending) return;
				setView(pending.payload);
				setApplied(pending.key);
				pendingRef.current = null;
			}, SWAP_COLLAPSE_MS);
		} else {
			pendingRef.current = null;
			setView(next);
			setApplied(refreshKey);
		}
	}, [open, refreshKey, next]);

	/* ----------------------------- Auto expand/collapse ----------------------- */

	// biome-ignore lint/correctness/useExhaustiveDependencies: applied is used to force a re-render
	useEffect(() => {
		if (!hasDesc) return;

		if (autoExpandRef.current) clearTimeout(autoExpandRef.current);
		if (autoCollapseRef.current) clearTimeout(autoCollapseRef.current);

		if (exiting || !allowExpand) {
			setIsExpanded(false);
			return;
		}

		if (autoExpandDelayMs == null && autoCollapseDelayMs == null) return;

		const expandDelay = autoExpandDelayMs ?? 0;
		const collapseDelay = autoCollapseDelayMs ?? 0;

		if (expandDelay > 0) {
			autoExpandRef.current = window.setTimeout(
				() => setIsExpanded(true),
				expandDelay,
			);
		} else {
			setIsExpanded(true);
		}

		if (collapseDelay > 0) {
			autoCollapseRef.current = window.setTimeout(() => {
				// Stay open while the action holds keyboard focus.
				if (!rootRef.current?.contains(document.activeElement)) {
					setIsExpanded(false);
				}
			}, collapseDelay);
		}

		return () => {
			if (autoExpandRef.current) clearTimeout(autoExpandRef.current);
			if (autoCollapseRef.current) clearTimeout(autoCollapseRef.current);
		};
	}, [
		autoCollapseDelayMs,
		autoExpandDelayMs,
		hasDesc,
		allowExpand,
		exiting,
		applied,
	]);

	/* ------------------------------ Derived values ---------------------------- */

	const minExpanded = headerHeight + HEIGHT * (MIN_EXPAND_RATIO - 1);
	const rawExpanded = hasDesc
		? Math.max(minExpanded, headerHeight + contentHeight)
		: minExpanded;

	const frozenExpandedRef = useRef(rawExpanded);
	if (open) {
		frozenExpandedRef.current = rawExpanded;
	}

	const expanded = open ? rawExpanded : frozenExpandedRef.current;
	const svgHeight = hasDesc ? Math.max(expanded, minExpanded) : headerHeight;
	const expandedContent = Math.max(0, expanded - headerHeight);
	const resolvedPillWidth = Math.min(width, Math.max(pillWidth, HEIGHT));
	const pillHeight = headerHeight + blur * 3;

	const pillX =
		position === "right"
			? width - resolvedPillWidth
			: position === "center"
				? (width - resolvedPillWidth) / 2
				: 0;

	/* ------------------------------- Inline styles ---------------------------- */

	const rootStyle = useMemo<CSSProperties & Record<string, string>>(
		() => ({
			"--gooey-height": `${headerHeight}px`,
			"--_mw": `${width - PILL_PADDING}px`,
			"--_h": `${open ? expanded : headerHeight}px`,
			"--_pw": `${resolvedPillWidth}px`,
			"--_px": `${pillX}px`,
			"--_sy": `${open ? 1 : headerHeight / pillHeight}`,
			"--_ph": `${pillHeight}px`,
			"--_by": `${open ? 1 : 0}`,
			"--_ht": `translateY(${open ? (expand === "bottom" ? 3 : -3) : 0}px) scale(${open ? 0.9 : 1})`,
			"--_co": `${open ? 1 : 0}`,
		}),
		[open, expanded, headerHeight, width, resolvedPillWidth, pillX, expand, pillHeight],
	);

	/* -------------------------------- Handlers -------------------------------- */

	const handleEnter: MouseEventHandler<HTMLDivElement> = useCallback(
		(e) => {
			onMouseEnter?.(e);
			if (hasDesc) setIsExpanded(true);
		},
		[hasDesc, onMouseEnter],
	);

	const handleLeave: MouseEventHandler<HTMLDivElement> = useCallback(
		(e) => {
			onMouseLeave?.(e);
			if (!rootRef.current?.contains(document.activeElement)) setIsExpanded(false);
		},
		[onMouseLeave],
	);

	const handleTransitionEnd: TransitionEventHandler<HTMLDivElement> =
		useCallback(
			(e) => {
				if (e.propertyName !== "height" && e.propertyName !== "transform")
					return;
				if (open) return;
				const pending = pendingRef.current;
				if (!pending) return;
				if (swapTimerRef.current) {
					clearTimeout(swapTimerRef.current);
					swapTimerRef.current = null;
				}
				setView(pending.payload);
				setApplied(pending.key);
				pendingRef.current = null;
			},
			[open],
		);

	/* -------------------------------- Swipe ----------------------------------- */

	const SWIPE_DISMISS = 30;
	const SWIPE_MAX = 20;
	const rootRef = useRef<HTMLDivElement>(null);
	const returnFocusRef = useRef<HTMLElement | null>(null);

	// Wait for React to commit the update before returning focus. The old
	// action is still present until the replacement finishes collapsing.
	useLayoutEffect(() => {
		if (!exiting && applied === refreshKey) return;
		const toast = rootRef.current;
		if (toast?.contains(toast.ownerDocument.activeElement)) {
			returnFocusRef.current?.focus({ preventScroll: true });
		}
	}, [applied, exiting, refreshKey]);

	// The SVG geometry follows the rendered width, which CSS caps on narrow screens.
	useLayoutEffect(() => {
		const el = rootRef.current;
		if (!el) return;
		const observer = new ResizeObserver(([entry]) => {
			const next = Math.round(entry.contentRect.width);
			if (next > 0) setWidth(next);
		});
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	const pointerStartRef = useRef<number | null>(null);
	const onDismissRef = useRef(onDismiss);
	onDismissRef.current = onDismiss;

	useEffect(() => {
		const el = rootRef.current;
		if (!el) return;

		const onMove = (e: PointerEvent) => {
			if (pointerStartRef.current === null) return;
			const dy = e.clientY - pointerStartRef.current;
			const sign = dy > 0 ? 1 : -1;
			const clamped = Math.min(Math.abs(dy), SWIPE_MAX) * sign;
			el.style.transform = `translateY(${clamped}px)`;
		};

		const onUp = (e: PointerEvent) => {
			if (pointerStartRef.current === null) return;
			const dy = e.clientY - pointerStartRef.current;
			pointerStartRef.current = null;
			el.style.transform = "";
			if (Math.abs(dy) > SWIPE_DISMISS) {
				onDismissRef.current?.();
			}
		};

		el.addEventListener("pointermove", onMove, { passive: true });
		el.addEventListener("pointerup", onUp, { passive: true });
		return () => {
			el.removeEventListener("pointermove", onMove);
			el.removeEventListener("pointerup", onUp);
		};
	}, []);

	const handlePointerDown = useCallback(
		(e: React.PointerEvent<HTMLDivElement>) => {
			if (exiting || !onDismiss) return;
			const target = e.target as HTMLElement;
			if (target.closest("[data-gooey-button], [data-gooey-close]")) return;
			pointerStartRef.current = e.clientY;
			e.currentTarget.setPointerCapture(e.pointerId);
		},
		[exiting, onDismiss],
	);

	/* --------------------------------- Render --------------------------------- */

	return (
		// A container, not a button: it has no action of its own and holds the
		// action button. Focus inside expands it the way hover does.
		<div
			ref={rootRef}
			data-gooey-toast
			data-ready={ready}
			data-expanded={open}
			data-exiting={exiting}
			data-edge={expand}
			data-position={position}
			data-state={view.state}
			className={className}
			style={rootStyle}
			onMouseEnter={handleEnter}
			onMouseLeave={handleLeave}
			onTransitionEnd={handleTransitionEnd}
			onPointerDown={handlePointerDown}
			onKeyDown={(e) => {
				if (e.key !== "Escape" || !onDismiss) return;
				e.preventDefault();
				e.stopPropagation();
				onDismiss();
			}}
			onFocus={(event) => {
				const from = event.relatedTarget;
				if (!event.currentTarget.contains(from)) {
					returnFocusRef.current = from instanceof HTMLElement ? from : null;
				}
				if (hasDesc) setIsExpanded(true);
			}}
			onBlur={(e) => {
				if (
					!e.currentTarget.contains(e.relatedTarget) &&
					!e.currentTarget.matches(":hover")
				) {
					setIsExpanded(false);
				}
			}}
		>
			<div data-gooey-canvas data-edge={expand}>
				<svg
					data-gooey-svg
					aria-hidden="true"
					width={width}
					height={svgHeight}
					viewBox={`0 0 ${width} ${svgHeight}`}
				>
					<GooeyDefs filterId={filterId} blur={blur} />
					<g filter={`url(#${filterId})`}>
						<rect
							data-gooey-pill
							x={pillX}
							rx={resolvedRoundness}
							ry={resolvedRoundness}
							style={{ fill: view.fill || "var(--gooey-bg)" }}
						/>
						<rect
							data-gooey-body
							y={headerHeight}
							width={width}
							height={expandedContent}
							rx={resolvedRoundness}
							ry={resolvedRoundness}
							style={{ fill: view.fill || "var(--gooey-bg)" }}
						/>
					</g>
				</svg>
			</div>

			<div ref={headerRef} data-gooey-header data-edge={expand}>
				<div data-gooey-header-stack>
					<div
						ref={innerRef}
						key={headerLayer.current.key}
						data-gooey-header-inner
						data-layer="current"
					>
						<div
							data-gooey-badge
							aria-hidden="true"
							data-state={headerLayer.current.view.state}
							className={headerLayer.current.view.styles?.badge}
						>
							{headerLayer.current.view.icon ??
								STATE_ICON[headerLayer.current.view.state]}
						</div>
						<span
							data-gooey-title
							data-state={headerLayer.current.view.state}
							className={headerLayer.current.view.styles?.title}
						>
							{headerLayer.current.view.title}
						</span>
					</div>
					{headerLayer.prev && (
						<div
							key={headerLayer.prev.key}
							data-gooey-header-inner
							data-layer="prev"
							data-exiting="true"
							aria-hidden="true"
						>
							<div
								data-gooey-badge
								aria-hidden="true"
								data-state={headerLayer.prev.view.state}
								className={headerLayer.prev.view.styles?.badge}
							>
								{headerLayer.prev.view.icon ??
									STATE_ICON[headerLayer.prev.view.state]}
							</div>
							<span
								data-gooey-title
								data-state={headerLayer.prev.view.state}
								className={headerLayer.prev.view.styles?.title}
							>
								{headerLayer.prev.view.title}
							</span>
						</div>
					)}
				</div>
			</div>

			{onDismiss && (
				<button
					type="button"
					data-gooey-close
					data-edge={expand}
					aria-label="Dismiss notification"
					onClick={onDismiss}
				>
					<X />
				</button>
			)}

			{hasDesc && (
				<div data-gooey-content data-edge={expand} data-visible={open}>
					<div
						ref={contentRef}
						data-gooey-description
						className={view.styles?.description}
					>
						{view.description}
						{view.button && (
							<button
								type="button"
								data-gooey-button
								data-state={view.state}
								className={view.styles?.button}
								onClick={(e) => {
									e.preventDefault();
									e.stopPropagation();
									view.button?.onClick(e);
								}}
							>
								{view.button.title}
							</button>
						)}
					</div>
				</div>
			)}
		</div>
	);
});