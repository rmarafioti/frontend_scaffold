// The site footer, on every page: the newsletter signup form and the copyright line, its year kept
// current by CurrentYear.
import CurrentYear from "@/app/_components/CurrentYear";
import NewsletterForm from "@/app/_components/forms/NewsletterForm";

// FILL: the site owner's name, as it should appear in the copyright line.
const SITE_OWNER = "Site Owner";

export default function Footer() {
  // The Footer is a Server Component on a static page, so this is the year the site was built.
  const buildYear = new Date().getFullYear();

  return (
    <footer>
      <NewsletterForm />
      <p>
        &copy; <CurrentYear buildYear={buildYear} /> {SITE_OWNER}. All rights
        reserved.
      </p>
    </footer>
  );
}
