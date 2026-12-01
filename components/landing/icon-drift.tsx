"use client"

import {
  Anchor, Archive, Award, Bell, Bookmark, Box, Calendar, Camera, Cloud, Compass, Cpu, Database,
  Feather, Flag, Flame, Folder, Gift, Globe, Headphones, Heart, Key, Layers, Leaf, Lightbulb,
  Lock, Mail, Map, Mic, Moon, Music, Package, Palette, Pen, Plane, Puzzle, Rocket, Scissors,
  Search, Send, Shield, Smile, Star, Sun, Tag, Ticket, Trophy, Umbrella, Upload,
} from "honestui/icons"

import styles from "@/components/landing/landing.module.css"

const ROWS = [
  [Anchor, Archive, Award, Bell, Bookmark, Box, Calendar, Camera, Cloud, Compass, Cpu, Database],
  [Feather, Flag, Flame, Folder, Gift, Globe, Headphones, Heart, Key, Layers, Leaf, Lightbulb],
  [Lock, Mail, Map, Mic, Moon, Music, Package, Palette, Pen, Plane, Puzzle, Rocket],
  [Scissors, Search, Send, Shield, Smile, Star, Sun, Tag, Ticket, Trophy, Umbrella, Upload],
]

/** Rows that slide past each other as the page scrolls. */
export default function IconDrift() {
  return (
    <div aria-hidden="true" className={styles.iconDrift}>
      {ROWS.map((row, index) => (
        <div key={index}>
          {[...row, ...row].map((Icon, at) => (
            <Icon key={at} />
          ))}
        </div>
      ))}
    </div>
  )
}
