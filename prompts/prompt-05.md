# Objective: Update Free Sound Tier Distribution and Pre-Production Playback Access

## Goal:

Update the sound library's tier distribution to allocate 150 free sounds across 57 non-keyboard categories while restricting all keyboard categories to the Pro tier. Additionally, enable playback for all premium sounds in the current non-production environment.

## Success Criteria:

* Exactly 150 free sounds are distributed across 57 categories (36 categories with 3 sounds each, and 21 categories with 2 sounds each).
* All 3 keyboard categories (*Linear switches*, *Tactile and clicky switches*, and *More keyboards*) and the typing pad feature are restricted to Pro/premium only.
* All premium sounds are playable in the pre-production environment.

## Constraints:

* Total free sounds must equal 150 ($36 \times 3 + 21 \times 2 = 150$).
* Exclude all keyboard categories from the free tier.

## Context:

* The application is not yet in production, requiring temporary playback access for premium sounds.
* To maintain the 150-sound total after making the 3 keyboard categories premium-only, 9 categories were upgraded from 2 to 3 free sounds: *Kids*, *Materials*, *Holidays*, *Weather*, *Pets and mascots*, *Shopping*, *Social media*, *Messaging*, and *Point of sale*.

## Tasks:

### 1. Configure Premium-Only Features and Pre-Production Access

* Restrict *Linear switches*, *Tactile and clicky switches*, and *More keyboards* to premium only, making the typing pad a Pro feature.
* Enable playback for all premium sounds since the system is not in production.

### 2. Assign 3 Free Sounds per Category (36 Categories)

* **Core UI:**
* *CTA:* Primary press, Submit, Cancel
* *Notification:* Message, Mention, Reminder
* *Feedback:* Success, Error, Warning
* *Others:* Tab switch, Open, Close
* *Transition:* Modal open, Modal close, Page forward
* *System:* Lock, Unlock, Charging


* **Product:**
* *AI:* Prompt sent, Thinking, Response done
* *Collaboration:* Someone joined, Comment added, Approved
* *Developer:* Build passed, Build failed, Commit
* *Media:* Play, Pause, Next track
* *Celebration:* Confetti, Level up, Achievement
* *Money:* Payment sent, Money received, Card declined
* *Accessibility:* Focus moved, Form error, Form submitted
* *Wellness:* Focus start, Break time, Meditation bell
* *Wearables:* Wrist ping, Success pulse, Error pulse


* **Formats:**
* *Loops:* Loading dots, Spinner, Focus: rain
* *Sonic logos:* Bright, Minimal, Friendly
* *Ringtones:* Aurora, Breeze, Pebble
* *Alarms:* Rise and shine, Gentle wake, Kitchen timer
* *Game UI:* Menu select, Item pickup, Victory
* *Onboarding:* Welcome, Next step, Setup complete


* **Styles:**
* *8-bit:* Tap, Success, Error
* *Sci-fi HUD:* Tap, Success, Error
* *Glitch:* Tap, Success, Error
* *Soft and ASMR:* Tap, Success, Error
* *Nature:* Tap, Success, Error
* *Luxury:* Tap, Success, Error
* *Kids:* Tap, Celebrate, Level up
* *Materials:* Wood tap, Glass tap, Metal tap


* **Seasonal and fun:**
* *Holidays:* Sleigh bells, Happy New Year, Gift unwrapped
* *Weather:* Rain starting, Sunny, Thunder
* *Pets and mascots:* Chirp, Mascot hello, Purr


* **App types:**
* *Shopping:* Added to bag, Order confirmed, Coupon unlocked
* *Social media:* Like, Post published, Comment
* *Messaging:* Sent, Received, Typing
* *Point of sale:* Barcode scan, Payment approved, Receipt printed



### 3. Assign 2 Free Sounds per Category (21 Categories)

* **App types:**
* *Email:* Sent, New in inbox
* *Calendar:* Event created, Reminder 10 minutes
* *Maps:* Route start, Arrived
* *Travel:* Booking confirmed, Gate change
* *Food:* Order placed, Delivered
* *Learning:* Correct, Incorrect
* *Security:* Code correct, Code wrong
* *Files:* Upload done, File deleted
* *Notes:* Note saved, Checklist done
* *Photo and video:* Filter applied, Export done
* *Design tools:* Snap to grid, Group
* *Spreadsheets:* Formula done, Formula error
* *Analytics:* Metric up, Metric down
* *Smart home:* Lights on, Doorbell
* *Car and EV:* Charging start, Seatbelt
* *Support:* Ticket opened, Ticket solved
* *Dating:* Match, Like sent
* *Crypto:* Transaction confirmed, Transaction failed
* *Projects:* Task created, Task completed
* *Music making:* Soft pad hit, Recording
* *Sports:* Goal, Final score