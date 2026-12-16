import { YOUTUBE_CHANNEL } from "./videos";

/** Our public social pages, linked from the footers and listed for search engines. */
export const FACEBOOK_PAGE = "https://www.facebook.com/myweightlossjournal";

export { YOUTUBE_CHANNEL };

/** Organization details for search engines, linking the website to its social pages. */
export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "My Weight Loss Journal",
  url: "https://myweightlossjournal.com",
  logo: "https://myweightlossjournal.com/icon.svg",
  sameAs: [FACEBOOK_PAGE, YOUTUBE_CHANNEL],
};
