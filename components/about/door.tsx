import styles from "@/components/about/about.module.css"

/** Connor's own door, taken from his 3D room. Scrolling opens it and walks through. */
export function Door() {
  return (
    <div className={styles.walk}>
      <div className={styles.doorway}>
        <div className={styles.scene}>
          <img
            alt="Connor’s room in 3D: a bookshelf, a window, a desk, a lamp, and an armchair."
            className={styles.room}
            decoding="async"
            height={1350}
            loading="lazy"
            src="/about/room.webp"
            width={2400}
          />
          <div className={styles.hall}>
            <img alt="" decoding="async" height={1350} loading="lazy" src="/about/hall.webp" width={2400} />
            <img
              alt="A green door with a brass plate that says Connor Love, and a welcome mat in front of it."
              className={styles.leaf}
              decoding="async"
              height={742}
              loading="lazy"
              src="/about/door.webp"
              width={404}
            />
          </div>
        </div>
        <a className={styles.enter} href="https://room.connorlove.com">
          Walk around the room
        </a>
      </div>
    </div>
  )
}
