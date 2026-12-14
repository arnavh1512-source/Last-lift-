# Submission write-up (draft)

I built the release page and put the idea machine inside it. Last Lift is a one-page site for a made-up single and short film: the cover, a preview player, a trailer loop, credits, links and a note from the director, and it works on phones. Its Launch kit panel turns a topic into YouTube titles, a description and hashtags for the release, using Claude or OpenAI with the key kept on the server, and a template mode when no key is set.

UI/UX choices: the page is treated as the record itself. The cover is a sleeve with the vinyl sliding out, the Launch kit prints its results as paper slips that say whether each title shows in full on a phone, and the footer is the back of a postcard. One serif typeface, newsprint grey with a brass accent, and no gradients or shadows. Each section has its own phone layout.

Tools: Next.js, React, TypeScript, GSAP with ScrollTrigger, React Bits (SplitText, CircularText, ScrollReveal, ScrollVelocity, CountUp, DecryptedText, Noise), transitions.dev's icon and text swaps, the tasteskill design system, and the claude-youtube SEO rules. The art, trailer loop and audio are placeholders I generated in code.

Next I'd add a real trailer embed and streaming links, a way to save and compare launch kits, and thumbnail text ideas.
