import type { MarketingQuestion } from "./types"

/** Questions about Recto, the example product. Replace them with your own. */
const EXAMPLE_QUESTIONS: MarketingQuestion[] = [
  {
    question: "Do reviewers need an account?",
    answer: (
      <p>
        No. Someone you invite can read, comment and approve from a link in their email. They only
        need an account to write.
      </p>
    ),
  },
  {
    question: "What happens if a document changes after approval?",
    answer: (
      <p>
        The approved version stays published. Any edit starts a new version, and everyone who
        approved the last one is asked again. They see only what changed.
      </p>
    ),
  },
  {
    question: "Can we bring our existing documents?",
    answer: (
      <>
        <p>
          Yes. Import Word files, Google Docs or a folder of PDFs. Word and Google files keep their
          comments and tracked changes. PDFs arrive as a first version you can approve but not edit.
        </p>
        <p>
          Most teams move one folder first. The <a href="#migration">import guide</a> takes about ten
          minutes to follow.
        </p>
      </>
    ),
  },
  {
    question: "Where is our data kept?",
    answer: (
      <p>
        In Frankfurt by default, or in Virginia if you choose the US when you sign up. Backups stay
        in the same region. Documents are encrypted in transit and at rest.
      </p>
    ),
  },
  {
    question: "How does billing work for people who join mid-month?",
    answer: (
      <p>
        You pay for the days they can write. If you are on yearly billing, we add the rest of the
        year to your next invoice and never charge for a seat you removed.
      </p>
    ),
  },
  {
    question: "Can we leave with everything?",
    answer: (
      <p>
        Yes. Export every version as Word and PDF, with the approval record as a spreadsheet. The
        export stays available for 60 days after you cancel.
      </p>
    ),
  },
]

export { EXAMPLE_QUESTIONS }
