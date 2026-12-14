# Submission write-up (draft)

I built the release page and put the idea machine inside it. Last Lift is a one-page site for a made-up single and short film: the cover, a preview player, a trailer loop, credits, links and a note from the director, and it works on phones. Its Launch kit panel turns a topic into YouTube titles, a description and hashtags for the release, using Claude or OpenAI with the key kept on the server, and a template mode when no key is set.

UI/UX choices: I studied album sites on Awwwards (Önnu Jónu Son, David Kushner, Emmit Fenn, Audiograph) before the final design. The page opens on the film itself with the title centred over it, the places to listen are set large beside the sleeve as the vinyl slides out, the colour moves from night to paper and back like chapters, and the player's bars move with the music. The Launch kit stacks its titles large, each with its length and whether it shows in full on a phone, and the footer is the back of a postcard. One serif typeface, newsprint grey with a brass accent, and no gradients or shadows. Each section has its own phone layout.

Tools: Next.js, React, TypeScript, GSAP with ScrollTrigger, React Bits (SplitText, CircularText, ScrollReveal, ScrollVelocity, CountUp, DecryptedText, Noise), transitions.dev's icon and text swaps, the tasteskill design system, and the claude-youtube SEO rules. The art, trailer loop and audio are placeholders I generated in code.

Next I'd add a real trailer embed and streaming links, a way to save and compare launch kits, and thumbnail text ideas.
