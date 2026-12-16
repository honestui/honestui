/**
 * Locally hosted contact sheets for the fictional people in the examples.
 * Place over initials in a positioned avatar. Unknown names and failed image
 * requests leave the fallback visible. Replace with your own avatar images.
 */
const portraits = new Map([
  ["Ines Duarte", 0],
  ["Tomás Aller", 1],
  ["Lena Fischer", 2],
  ["Sam Okafor", 3],
  ["Priya Nair", 4],
  ["Jonas Weck", 5],
  ["Mara Osei", 6],
  ["Hanne Lindqvist", 7],
  ["Dario Bellini", 8],
  ["Sol Martínez", 9],
  ["Ted Okafor", 10],
  ["Lena Hoff", 11],
  ["Marcus Bell", 12],
  ["Yuki Arai", 13],
  ["Noor Haddad", 14],
  ["Jens Moller", 15],
  ["Wren Adeyemi", 16],
  ["Ana Sousa", 17],
  ["Elif Demir", 18],
  ["Kwame Asante", 19],
  ["Lotte Brandt", 20],
  ["Mei Tanaka", 21],
  ["Rafael Costa", 22],
  ["Helena Sarmento", 23],
  ["Ida Berg", 24],
  ["Lea Nyman", 25],
  ["Tomas Ek", 26],
  ["Ana Ruiz", 27],
  ["Wen Li", 28],
  ["Theo Grant", 29],
  ["Ruth Ansah", 30],
  ["Priya Shah", 31],
  ["Aoife Kerr", 32],
  ["Marek Novak", 33],
  ["Sam Ellery", 34],
  ["Joan Pike", 35],
  ["Callum Reid", 36],
  ["Nadia Haddad", 37],
  ["Owen Price", 38],
  ["Felix Ward", 39],
  ["Grace Lim", 40],
])

export function BlockPortrait({ name }: { name?: string }) {
  const index = name ? portraits.get(name) : undefined
  if (index === undefined) return null
  const sheet =
    index < 16 ? "/marketing/portraits.webp" : index < 32 ? "/marketing/people.webp" : "/marketing/signers.webp"
  const side = index < 32 ? 4 : 3
  const position = index < 32 ? index % 16 : index - 32
  const step = 100 / (side - 1)

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] bg-no-repeat"
      style={{
        backgroundImage: `url("${sheet}")`,
        backgroundSize: `${side * 100}% ${side * 100}%`,
        backgroundPosition: `${(position % side) * step}% ${Math.floor(position / side) * step}%`,
      }}
    />
  )
}
