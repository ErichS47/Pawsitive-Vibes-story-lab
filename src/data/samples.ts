import type { SourceInputItem } from '../types.ts';

export interface StorySamplePreset {
  id: string;
  label: string;
  subLabel?: string;
  sourceAttribution: string;
  editorNotes: string;
  sources: SourceInputItem[];
}

export const STORY_SAMPLE_PRESETS: StorySamplePreset[] = [
  {
    id: 'bruno-multi-source',
    label: 'Bruno the One-Eared Dog',
    subLabel: 'Classic Rescue',
    sourceAttribution: 'SPCA of Wake County',
    editorNotes:
      'Verified status: FOSTER FIRST with Levi (Army Specialist at Fort Bragg) while completing heartworm treatment; adoption becomes official after treatment.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · Shelter & Foster Fact Sheet',
        content: `Bruno, a young dog, was kept chained outdoors in North Carolina. When another dog attacked him, he couldn't get away and lost one of his ears.
The SPCA of Wake County took Bruno in. Staff gave him a stuffed dog toy for comfort inside his kennel, and he became attached to it.
A staff member found he had chewed off one of the toy's ears on the same side as his own missing ear. The shelter shared a matching photo.
The shelter wrote: "Bruno knows there's nothing wrong with him."
The post brought attention from people wanting to adopt him.
Bruno has heartworm disease, and his treatment is supported by donations.
Levi, an Army Specialist stationed at Fort Bragg, stepped forward to welcome Bruno. Bruno goes home with Levi as a FOSTER first while completing heartworm treatment; the adoption becomes official after treatment. The one-eared stuffed toy went home with him too.`,
      },
      {
        id: 'src-2',
        label: 'Source 2 · Local News Report',
        content: `Bruno lost his left ear before coming to the SPCA of Wake County and removed the left ear of his stuffed toy dog.
SPCA of Wake County posted on Facebook: "Y'all Bruno tore one of the ears off his favorite stuffed toy — the same ear he's missing himself. The staff member who found this couldn't believe it, so she took these photos to show the rest of our team. Bruno used to live chained up outside, and his ear was torn off when another dog attacked him and he couldn't run away. But Bruno knows there's nothing wrong with him, and now he has a best friend just like him to prove it. You're perfect just the way you are, Bruno."`,
      },
    ],
  },
  {
    id: 'moose-waiting',
    label: 'Moose Waiting by Empty Bed',
    subLabel: 'Senior Loyalty',
    sourceAttribution: 'Eleventh Hour Rescue',
    editorNotes: 'Owner passed away in hospital. Moose sat vigil by empty hospital bed before rescue group stepped in.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · Eleventh Hour Rescue',
        content: `A 3-year-old lab mix named Moose captured hearts around the world after a photograph showed him sitting patiently by his late owner's empty hospital bed.
Moose's owner had been admitted to the hospital and passed away shortly after. Unaware that his beloved human wasn't coming back, Moose refused to leave the room.
Eleventh Hour Rescue in New Jersey took Moose in and began searching for a compassionate family who could give this loyal dog time to heal from his heartbreak.
Thousands of people shared his photo, and within days, a wonderful local family stepped forward to adopt Moose and give him the peaceful life he deserved.`,
      },
    ],
  },
  {
    id: 'penny-jax',
    label: 'Penny the Deaf Pup & Jax',
    subLabel: 'Special Needs',
    sourceAttribution: 'Humane Society of Tampa Bay',
    editorNotes: 'Deaf puppy learned hand signals with guidance from resident senior dog Jax.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · Shelter Report',
        content: `Penny, a deaf 4-month-old terrier mix, had trouble understanding what people wanted from her and was often frightened by sudden movements.
The Humane Society introduced Penny to Jax, a calm 8-year-old shepherd mix who served as the shelter's gentle guide dog.
Jax immediately took Penny under his wing, showing her how to look up for visual cues and hand signals.
Within two weeks, Penny learned "sit", "stay", and "come" through hand gestures, following Jax's example every step of the way.`,
      },
    ],
  },
  {
    id: 'care-desert-puppies',
    label: 'C.A.R.E. Desert Puppies',
    subLabel: 'Driveway Note',
    sourceAttribution: 'C.A.R.E. Sanctuary',
    editorNotes: 'Six puppies in driveway, note taped to top from homeless finder, awaiting vaccinations/spay-neuter/microchips before adoption.',
    sources: [
      {
        id: 'src-1',
        label: 'C.A.R.E. Sanctuary / The Dodo Article',
        content: `Staff members at C.A.R.E. Sanctuary were arriving to work one morning when they noticed a crate sitting in the driveway. Their stomachs dropped as they approached the crate and found six puppies crammed inside, waiting for someone to notice them.

There was a note taped to the top of the crate. It said, “To whom it may concern, I found these puppies abandoned in the desert. Found them last week. I’m homeless and cannot take care of them. I hope you find them good homes. Thank you.”

The puppies had been left overnight and were understandably scared and timid at first. The staffers quickly brought them inside and helped them settle in. Once the puppies realized they were safe, they began to relax.

Thankfully the puppies appeared to be healthy, just hungry after being left with no food or water. Everyone was glad the puppies had ended up at the sanctuary but wished it had happened in a different way.

“The note left us with mixed emotions,” Maria P., manager and president of C.A.R.E. Sanctuary, told The Dodo. “We were saddened that someone felt they had no other option, but grateful they chose to leave the puppies somewhere they would receive care rather than abandon them in a more dangerous situation. Our concern quickly turned to ensuring the puppies were safe, healthy and loved."

The puppies are around 3 months old and appear to be Malinois and German shepherd mixes. Their little personalities are emerging more and more as time goes on, and they’re thriving in the care of their rescuers.

“What began as a sad and uncertain situation has turned into a hopeful one,” Maria said. “They are safe, loved and enjoying all the care and attention every puppy deserves while they wait for their forever families."

Once the puppies have received all their vaccinations and have been spayed or neutered and microchipped, they’ll be ready to be put up for adoption. Their friends at C.A.R.E. Sanctuary can’t wait to find them the perfect homes.`,
      },
    ],
  },
  {
    id: 'canal-11-puppies',
    label: '11 Canal Puppies in Dirt Box',
    subLabel: 'Benchmark 9.8 (High RPM)',
    sourceAttribution: 'The Dodo & Kate’s Furreka Rescue',
    editorNotes: 'August canal discovery by irrigation worker near Los Banos Creek. 11 water-named puppies. Verbatim quotes: "The puppies were hot, hungry and thirsty" & "You can hold them like babies".',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · The Dodo (Maeve Dunigan) / Kate’s Furreka Rescue',
        content: `One August day, an irrigation worker walking along a canal near Los Banos Creek in California noticed a cardboard box sitting in the dirt path. A group of small puppies was gathered around it.

He immediately alerted Kate’s Furreka Rescue (KFR). When the rescue team arrived, they found 11 puppies, with many still stuck inside the box.

“The puppies were hot, hungry and thirsty,” a rescue team member told The Dodo.

The puppies were taken in for medical care, hydration, and regular meals, then moved into foster homes where they are now thriving.

“You can hold them like babies,” the rescue team said. “Our hearts were so happy to see them safe.”

Their foster families gave all 11 puppies fitting water-inspired names: River, Brooks, Dewdrop, Misty, Bay, Kai, Hudson, Wells, Banks, Nile and Hydro. Once they complete their vaccinations and spay/neuter surgeries, they will take the next steps toward permanent adoption.`,
      },
    ],
  },
  {
    id: 'bonnie-muttville',
    label: '14yo Bonnie & Yellow Note',
    subLabel: 'Senior Dog Care',
    sourceAttribution: 'Muttville Senior Dog Rescue',
    editorNotes: 'Adoption completed to Margaret Vance with Sunday visits to nursing facility.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · The Dodo / Muttville',
        content: `Volunteers at Muttville Senior Dog Rescue in San Francisco took in a 14-year-old golden retriever named Bonnie in November.
Bonnie was surrendered after her 82-year-old owner, Arthur, suffered a stroke and moved into a skilled nursing facility that did not allow pets.
Inside Bonnie's crate was her worn plaid blanket and a handwritten note on lined yellow paper that read: "Please don't let her sleep in the dark. She gets confused at night and looks for my chair."
For the first four days, Bonnie refused to eat her kibble and lay with her chin resting on the folded blanket.
Retired elementary school teacher Margaret Vance, 68, drove two hours from Sacramento to adopt Bonnie. Margaret noticed the nursing facility was 15 minutes from her daughter's house and promised to bring Bonnie to visit Arthur every Sunday afternoon.`,
      },
    ],
  },
  {
    id: 'pepper-marketplace-rescue',
    label: 'Pepper the 9yo Frenchie',
    subLabel: 'Marketplace Stolen Pet (8.5★)',
    sourceAttribution: 'WBNS 10TV',
    editorNotes: 'Stolen from car in Worthington, Ohio outside restaurant while picking up food. Window smashed. Needs eye medication 3x/day. Sold on Facebook Marketplace; buyer saw online appeals and called Liz. Reunited with bonded sister Olive.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · WBNS 10TV (CBS Columbus) / Liz Harrison',
        content: `Liz Harrison's family stepped inside a Worthington, Ohio restaurant to pick up food. When they came back outside, they discovered their car's back window had been smashed in, and their 9-year-old French Bulldog, Pepper, was gone.

Pepper has a chronic eye condition requiring special eye medication three times a day, and she had an appointment scheduled with her eye specialist that very day. 

Her heartbroken owner, Liz, pleaded through local news and social media for whoever had her to simply leave her at a shelter or a veterinarian's office, with no questions asked.

Instead, Pepper was listed and sold to an unsuspecting buyer on Facebook Marketplace.

After seeing the family's widespread viral appeals and community shares online, the person who purchased Pepper realized who she was and contacted Liz immediately to return her.

Liz held Pepper tightly in her arms and sobbed with relief. "I'm so grateful for the thousands of people who shared our story," Liz said.

Pepper is now safely back home resting with her bonded 5-year-old French Bulldog buddy, Olive.`,
      },
    ],
  },
  {
    id: 'shelly-same-box',
    label: 'Shelly & Exact Same Box',
    subLabel: 'Gold Standard (9.9★)',
    sourceAttribution: 'NAWS Humane Society',
    editorNotes: 'Gold-standard benchmark: Returned to shelter in exact same cardboard box she left in five years ago. Adopted in 2020 from NAWS Humane Society, returned at age 7. Merged quote shared by Fran Grzesik, director at NAWS Humane Society. Adopted weeks later by Natalie while treating a weepy eye.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · NAWS Humane Society / The Dodo Report',
        content: `In 2020, a local family brought home a young cat named Shelly from NAWS Humane Society in Mokena, Illinois. Half a decade later, the family surrendered the 7-year-old feline back to the rescue inside the original cardboard carrier she had departed in five years earlier.

Overwhelmed by losing her home, Shelly tucked herself behind her litter tray and rarely tolerated anyone getting close enough to pet her. Whenever staff softly lifted her up, she would tuck her tiny face straight into their arms.

“All Shelly wants to do is disappear [and] to go back to her previous life. A life that was full of love,” NAWS Humane Society director Fran Grzesik recalled.

With steady kindness and soft reassurance, the timid cat gradually began trusting staff again. Soon after, an adopter named Natalie welcomed her home, giving Shelly plenty of warmth and affection even while nursing a watery eye.`,
      },
    ],
  },
  {
    id: 'cheddar-peanut-foster',
    label: 'Cheddar & Foster Kitten Peanut',
    subLabel: 'Title Benchmark (9.6★)',
    sourceAttribution: 'The Dodo',
    editorNotes: 'Family fostered kitten Peanut, then returned her to shelter when foster period ended. Resident orange cat Cheddar bonded with her and kept looking/searching for her. Heartbroken for Cheddar, the family went back to adopt Peanut.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · The Dodo / Cheddar & Peanut',
        content: `When a family took in a tiny foster kitten named Peanut, their resident orange cat, Cheddar, immediately bonded with her. The two spent their days cuddling, playing, and following each other around.

When it was time for Peanut to return to the shelter to be put up for adoption, the family said a tearful goodbye.

But as soon as Peanut was gone, Cheddar was heartbroken. He kept looking for her and wouldn't stop searching for his little friend.

“Seeing him look for her broke our hearts,” his owner shared.

Realizing Cheddar had already chosen his sister, the family went back to the shelter and officially adopted Peanut. Now the two best friends are back together for good.`,
      },
    ],
  },
  {
    id: 'jin-matted-stray',
    label: 'Jin — Matted Dog Under Car',
    subLabel: 'Grooming Twist (9.8★)',
    sourceAttribution: 'The Dodo & Rescue Team',
    editorNotes: 'Archetype: GROOMING_TRANSFORMATION. Small stray dog found hiding under a parked car in blistering heat, weighed down by years of heavy matted fur. Rescuers coaxed him out and named him Jin. Quote: “We couldn’t even tell if he was a boy or a girl.” After having all his matted fur shaved off, a tiny, bright-eyed white pup emerged wagging his tail.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · Stray Grooming Transformation (Jin)',
        content: `On a blistering summer day, rescuers found a small stray dog hiding underneath a parked car to escape the heat. He was completely buried under thick, heavy layers of overgrown, dirty fur that made it hard for him to even walk.

Rescuers gently coaxed the frightened dog out from under the car, brought him to safety, and named him Jin.

“When we first found him, his fur was so severely matted that you couldn’t even tell if he was a boy or a girl,” the rescue team shared.

Veterinarians and groomers spent hours gently shaving off the heavy, tangled coat that had weighed Jin down for so long.

Once all the matted fur was shaved away, an unrecognizable, tiny white dog with bright dark eyes emerged. Free from the heavy weight, Jin immediately started wagging his tail and leaning in for gentle pets as he begins his new life in foster care.`,
      },
    ],
  },
  {
    id: 'mildred-shelter-appeal',
    label: 'Mildred — 12yo Shelter Appeal',
    subLabel: 'Shelter Appeal (9.8★)',
    sourceAttribution: 'The Pennsylvania SPCA',
    editorNotes:
      'Archetype: SHELTER_ADOPTION_APPEAL. Preserve multi-sensory hook ("Among the barking, the footsteps, and all the commotion..."), staccato dream sentences ("Perhaps a quiet home. A soft bed. A slow walk."), standalone emotional bridge ("At this stage in her life, Mildred deserves that."), persuasive personality reassurance ("settle in and thank them with so much love"), exact "waived" (not "completely waived"), adoption-aligned CTA, and structured 🏠/📍/⭐️ footer.',
    sources: [
      {
        id: 'src-1',
        label: 'Source 1 · The Pennsylvania SPCA Shelter Post (Mildred)',
        content: `Among the barking, the footsteps, and all the commotion of shelter life, 12 year old Mildred closes her eyes and drifts off to sleep.

It’s hard not to wonder what she might be dreaming about. Perhaps a quiet home. A soft bed. A slow walk. Someone who will be there when she wakes up.

At this stage in her life, Mildred deserves that.

She can be a bit reserved at first, but we know that with the right family, she will settle in and thank them with so much love. She is open to meeting dog-savvy kids and other lowkey pups. And thanks to our friends at @freshpet, her adoption fee is waived.

Mildred’s golden years deserve to be just that. Golden. 💛
-
🏠 The Pennsylvania SPCA
📍 350 E Erie Ave., Philadelphia, PA 19134
⭐️ Kennel #3079`,
      },
    ],
  },
];


