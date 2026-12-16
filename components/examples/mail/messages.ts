import { art, type Picture } from "../shared/media";
import type { LocalFile } from "../shared/uploads";
import { owner } from "../shared/ui";

export type Folder = "Inbox" | "Starred" | "Drafts" | "Sent" | "Archive" | "Trash";
export type Attachment = LocalFile;

export type Letter = {
  from: string;
  stamp: string;
  body: string;
  attachments: Attachment[];
};

export type Thread = {
  id: string;
  name: string;
  address: string;
  subject: string;
  unread: boolean;
  starred: boolean;
  folder: Exclude<Folder, "Starred" | "Drafts">;
  messages: Letter[];
};

export type Draft = {
  id: string;
  replyTo?: string;
  to: string;
  subject: string;
  body: string;
  attachments: Attachment[];
};

export function blank(reply?: Thread): Draft {
  return {
    id: crypto.randomUUID(),
    replyTo: reply?.id,
    to: reply?.address ?? "",
    subject: reply ? "Re: " + reply.subject : "",
    body: "",
    attachments: [],
  };
}

export function visibleIn(item: Thread, box: Folder) {
  if (box === "Starred") return item.starred && item.folder !== "Trash";
  if (box === "Sent") return item.folder !== "Trash" && item.messages.some((m) => m.from === owner);
  return item.folder === box;
}

export function latest(thread: Thread) {
  return thread.messages[thread.messages.length - 1];
}

function received(
  id: string,
  name: string,
  address: string,
  subject: string,
  stamp: string,
  body: string,
  options: {
    unread?: boolean;
    starred?: boolean;
    folder?: Thread["folder"];
    attachments?: Picture[];
    previous?: Letter[];
  } = {},
): Thread {
  return {
    id,
    name,
    address,
    subject,
    unread: !!options.unread,
    starred: !!options.starred,
    folder: options.folder ?? "Inbox",
    messages: [
      ...(options.previous ?? []),
      { from: name, body, stamp, attachments: options.attachments ?? [] },
    ],
  };
}

export const mail = [
  received(
    "cover",
    "Sam Okafor",
    "sam@passage.example",
    "Cover options for the winter issue",
    "10:42 AM",
    "Hi Lena,\n\nI narrowed the shoot down to two frames. The train has enough dark space above the tracks for the masthead. The cabin feels quieter and could work well on the inside spread.\n\nWhich one should I send to print this afternoon?\n\nSam",
    {
      attachments: [art.rail, art.cabin],
      previous: [
        {
          from: owner,
          body: "Could you send the final two selects together? I’d like to see how they sit next to each other before we lock the cover.",
          stamp: "9:12 AM",
          attachments: [],
        },
      ],
    },
  ),
  received(
    "paper",
    "Ines Duarte",
    "ines@ateliernorte.example",
    "Paper samples are here",
    "10:24 AM",
    "The printer dropped off three new stocks this morning. I’ve left them by your desk with the uncoated sheet on top.\n\nCould we choose one before the end of the day?",
    { unread: true, starred: true },
  ),
  received(
    "site",
    "Sol Martínez",
    "sol@mesa.example",
    "Studio visit on Friday",
    "9:51 AM",
    "I booked the small meeting room for 11. We’ll start with the material samples, then walk through the new showroom together.\n\nSee you Friday,\nSol",
    { unread: true },
  ),
  received(
    "prisms",
    "Jonas Weck",
    "jonas@lumen.example",
    "Lumen campaign selects",
    "9:08 AM",
    "Here are the color studies we talked about. The light was only right for a few minutes, but we got the reflection.\n\nI can send the print files once you’ve made a selection.",
    { attachments: [art.prism, art.glass], starred: true },
  ),
  received(
    "notes",
    "Mara Osei",
    "mara@ateliernorte.example",
    "Notes from yesterday",
    "Yesterday",
    "The team liked the smaller wordmark and the crop on the back cover. Could you make those two changes in the next round?",
  ),
  received(
    "press",
    "Tomás Aller",
    "tomas@press.example",
    "Press check confirmed",
    "Yesterday",
    "Thursday at 2 works for us. Please use the entrance by the loading dock and ask for Maria at reception.",
    { unread: true },
  ),
  received(
    "forms",
    "Hanne Lindqvist",
    "hanne@kiln.example",
    "Vessel studies",
    "Mon",
    "I’ve attached the finished still life. The smaller vases are going to the gallery on Wednesday.\n\nWhat do you think about using this for the invitation?",
    { attachments: [art.forms] },
  ),
  received(
    "books",
    "Dario Bellini",
    "dario@atelierpress.example",
    "Book fair table",
    "Mon",
    "We have a double table by the entrance. Let’s keep a little room for the proofs so visitors can see how a book comes together.",
    { starred: true },
  ),
  received(
    "dinner",
    "Priya Nair",
    "priya@mesa.example",
    "Friday dinner",
    "Sun",
    "I made a reservation at Luca for 7. The table is under my name. See you there!",
  ),
  received(
    "license",
    "Noor Haddad",
    "noor@north.example",
    "Photography credits",
    "Fri",
    "You can use the full names from the contact sheet. The photographers asked that we credit the locations as well.",
    { unread: true },
  ),
  received(
    "shelf",
    "Ines Duarte",
    "ines@ateliernorte.example",
    "New reference shelf",
    "Thu",
    "The library is sorted by publisher now. Could you return the two coastal issues to the blue shelf when you’re finished with them?",
  ),
  received(
    "museum",
    "Grace Lim",
    "grace@hall.example",
    "South entrance",
    "Wed",
    "They’ve finished the new doors at the museum. Here’s a photograph from my visit last week.",
    { folder: "Archive", attachments: [art.concrete] },
  ),
  received(
    "room",
    "Sam Okafor",
    "sam@passage.example",
    "Old room booking",
    "Tue",
    "We moved to a larger room. You can disregard this booking.",
    { folder: "Trash" },
  ),
  received(
    "quote",
    "Ana Sousa",
    "ana@vila.example",
    "Cloth and foil proof",
    "Tue",
    "The sample is on the way. Could you send it back with your notes on the lettering?",
    { starred: true, folder: "Archive" },
  ),
];
