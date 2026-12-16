# AI Use Documentation

I used AI (chatbots, not embedded/builder tools) for help with coding this site.
1. https://share.gemini.google/KTkgbNafjfea (fixing deployment to GitHub pages, which I am no longer using)
2. https://share.gemini.google/nIQnmus1blok (guidance for timeline and building)
3. https://share.gemini.google/uRyiLl718F0P (style sheet tweaking)
4. Unavailable (agentic coding with Antigravity)

## 1: GitHub pages
I had trouble deploying my site, so I consulted Gemini. I successfully deployed it, ensuring that no sensitive files would be shared on GitHub and everything would appear as desired. Later, I moved to Netlify.

## 2: Guidance for timeline and building
Gemini helped me architect my Music app by doing things like:
- Suggesting the structure of the app (what components I should have)
- Suggesting helper functions based on the API's JSON output (which was much needed once I realized the output structure varied with different songs)
- Providing starter code and code examples

I would take this starter code and examples and:
- Rewrite it using syntax I was familiar with
- Ask conceptual questions about why certain choices were made and what different variables and functions did

Once I wrote my version, Gemini helped by:
- Debugging my code errors
- Answering my conceptual questions

I ultimately:
- Read over each line and made sure I understood what was happening
- Commented my code so I can understand it later
- Created a diagram to describe how the app works

## 3: Style sheet tweaking
Gemini provided CSS style rules for my app based on the style I described. I ultimately:
- Read over each line and made sure I understood what was happening
- Saved the files and closely checked my localhost site to ensure things were appearing as desired
- Checked for responsiveness using the developer console to stretch and smoosh the screen

## 4: Agentic coding experimentation
I experimented with Google’s Antigravity to extend my music discovery app's features, improving accessibility and ease of navigation. 

1. **Accessibility**: My first prompt focused on ARIA tags. It then added many ARIA tags and loading states to communicate the dynamic states of my React app. It also added links to skip to different content headers, but I deleted them. I found the viewport large enough and the amount of content small enough that these jumps weren’t needed. Everything was already visible.   
2. **Navigation**: My second prompt focused on keyboard navigation. I suggested adding “i” to toggle a shortcut menu and numbers that could correspond to different SongItem boxes. Antigravity went above and beyond, adding even more shortcuts to help users manage and inspect songs. For my third and fourth prompts, I had Antigravity obscure these shortcuts from mobile users. 

Reflecting on this experience, I want to note that I didn’t re-read everything that it wrote. I kind of just trusted that it would “do the right thing.” My complacency might be riskier if this were not a student project, but I think this use of AI was appropriate at this scope. I also want to note that with the first two prompts, I used 43% of my weekly limit. With the next, I reached 54%. With the last, I reached 69% (which I think is quite a bit)\! However, I thought Antigravity did a great job completing these tasks as requested. I was impressed by its capacity to execute my vision.