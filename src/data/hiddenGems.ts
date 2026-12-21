export interface HiddenGemItem {
  id: string;
  spotMatchName: string;
  name: string;
  neighborhood: string;
  category: 'hidden' | 'artisan';
  notOnTouristMap: boolean;
  feature: string;
  story: string;
  imageUrl: string;
  fallbackGradient: string;
  lat: number;
  lng: number;
  craftType: string;
  residentNote: string;
}

export const HIDDEN_GEMS: HiddenGemItem[] = [
  {
    id: 'chitralaya',
    spotMatchName: 'Chitralaya',
    name: 'Chitralaya',
    neighborhood: 'Old Mysuru',
    category: 'artisan',
    notOnTouristMap: true,
    feature: 'The story of traditional Mysuru toys.',
    story:
      'A quiet home-gallery preserving the painted figures, lacquer toys, and Ganjifa craft traditions that once filled every old-town courtyard during Dasara.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/AZYojnPO6NmRJBI16-DI3MNXOTXvXc4QoT3AecbveT68EbaGHV4roYf9cjyGeothiiyVzjBtkEcvVzDz0J4QDh061z1P3fy8pN6EEQCMq2LpSJxqI038UYB2Fd2MCVuXcLxxQmjRqatTpad7jtbmCvA0NMSa3ysI1APA_6lZcrU?purpose=inline',
    fallbackGradient: 'from-[#713B32] via-[#4A261F] to-[#211A16]',
    lat: 12.3012,
    lng: 76.6498,
    craftType: 'Traditional Toys & Ganjifa',
    residentNote: '“Every shelf holds a story told through natural vegetable lacquer and patient brush strokes.”',
  },
  {
    id: 'kashyapashilpa',
    spotMatchName: 'Kashyapashilpa',
    name: 'Kashyapashilpa Kalanikethana',
    neighborhood: 'Agrahara',
    category: 'artisan',
    notOnTouristMap: true,
    feature: 'Meet the sculptor and explore the art of stone carving.',
    story:
      'Tucked inside the historic lanes of Agrahara, chisels still tap calmly against soapstone and granite, continuing a sculptural lineage linked to classical Karnataka temples.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/GYfJ0ErkHP8yzttZm2AUtC0pEEBcTENOhyembgoBns2-nt3s5Bt8cTUiH04xpL3tXOpflva38nmn0-7EZKA_yH6EpHBdSqaG4r3l6wlP5l-yZOGMQGGeTSAtLC2BJynKAZILV765VovKYPeW5_EMfJksWwImUjvtaatP9dI_uYY?purpose=inline',
    fallbackGradient: 'from-[#333D32] via-[#283027] to-[#211A16]',
    lat: 12.2974,
    lng: 76.6526,
    craftType: 'Soapstone & Temple Carving',
    residentNote: '“Pause outside the workshop — you can hear the rhythm of the chisel long before you see the dust.”',
  },
  {
    id: 'arun-fine-arts',
    spotMatchName: 'Arun Fine Arts',
    name: 'Arun Fine Arts',
    neighborhood: 'Mandi Mohalla Area',
    category: 'artisan',
    notOnTouristMap: true,
    feature: 'From raw wood to intricate artwork.',
    story:
      'A traditional Mysuru rosewood-inlay workshop where dark timber planks are patiently fitted with hand-cut geometric motifs, floral scrollwork, and royal scenes.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/Te4il7QcC2QJ8R7hl9YLOxAnLHBhr5GuP6JZHbRdrvty5xIbxjLmBXBE6swYypG2XRqoXBtbC4zsOmwdPmQ5ET2M8PZa1ZsirlksXVQYjapTbNgoi8qfyf9bB1AAAixDL3gW4q3afMLTnAQmI-KsGUFnfhgyt9A7GM4dPb6aaUM?purpose=inline',
    fallbackGradient: 'from-[#5A3528] via-[#3A221A] to-[#211A16]',
    lat: 12.3156,
    lng: 76.6538,
    craftType: 'Rosewood Inlay Craft',
    residentNote: '“Hold a finished panel to the morning light — every tiny curve was cut by hand.”',
  },
  {
    id: 'kala-devi',
    spotMatchName: 'Kala Devi Museum',
    name: 'Kala Devi Doll Museum',
    neighborhood: 'Mysuru',
    category: 'hidden',
    notOnTouristMap: true,
    feature: 'The stories behind Mysuru’s doll-making traditions.',
    story:
      'South India’s first dedicated dolls gallery celebrates the heritage of Bombe Habba — arranging handcrafted terracotta, wood, and silk dolls into vivid cultural tableaus.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/vLlzCFWPsDIv-yRD4bTLzlURLvBzXujsfrbLRz-X5S4DmGh-OndfZ68_Crg19eeFO1O6zBmkUmGdzxNZjGLoCgWHVczRm-qLUKQF7-GvgoaN4c9gFEcCj0EOeh3_7BRKiOvQpnaOr9P_NrQj-PsWjjFoxLRkF1ycKwiIb7wZggs?purpose=inline',
    fallbackGradient: 'from-[#7A5230] via-[#4D331E] to-[#211A16]',
    lat: 12.2925,
    lng: 76.6345,
    craftType: 'Cultural Doll Gallery',
    residentNote: '“Walk through during autumn and you’ll understand why generations treasure every tiny figurine.”',
  },
  {
    id: 'manav-sangrahalaya',
    spotMatchName: 'Manav Sangrahalaya',
    name: 'Indira Gandhi Rashtriya Manav Sangrahalaya',
    neighborhood: 'Wellington Lodge',
    category: 'hidden',
    notOnTouristMap: false,
    feature: 'Forgotten traditions and indigenous knowledge.',
    story:
      'A serene museum showcasing South India’s folk and tribal heritage — vernacular dwellings, woven baskets, agrarian tools, and songs passed down across generations.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/xFDtmuP-8dsGMyBxta_zNJInM_5yHDbegnibLkolPR0Vk4PtwAiGTRF9X1zOqKYdg-Am6Q6VJAJYoNQxCyXZXUJ64lOMHuh4ToSATeGFuURuvT-dmNqR5-pzJrAA3jHTa-KuiRu-iPDhP657Muevore0NnR4zN8Qs1yU4tWSE?purpose=inline',
    fallbackGradient: 'from-[#333D32] via-[#2B3329] to-[#211A16]',
    lat: 12.3114,
    lng: 76.6689,
    craftType: 'Folk & Tribal Museum',
    residentNote: '“Quiet gardens, shade trees, and living architecture far removed from the busy main roads.”',
  },
  {
    id: 'sandalwood-museum',
    spotMatchName: 'Sandalwood Museum',
    name: 'Sandalwood Museum',
    neighborhood: 'Ashokapuram',
    category: 'hidden',
    notOnTouristMap: true,
    feature: 'The history and craft behind Mysuru’s sandalwood legacy.',
    story:
      'Housed at Aranya Bhavan, this specialized museum tells the story of royal sandalwood forests, traditional distillation, fine woodcarving, and modern conservation.',
    imageUrl:
      'https://images.openai.com/static-rsc-4/I2tLc4PvUuFurnMgXBzsRFZ1_VXZYkd2HD_d16jOAFzLLXw0ZRJah1hOJ98f2vVQ7Ft21Dd7Zbq5M-6atjcoxcOQ_jDTwFvk1PYCN63qDWQVyAmKepJ8rnneW4Nx9eF0Bhe2-DRP4ziVXUlS6JBtWmkHvtbxdj7vQfLzKeklOxM?purpose=inline',
    fallbackGradient: 'from-[#B58B50] via-[#6E512B] to-[#211A16]',
    lat: 12.2862,
    lng: 76.6458,
    craftType: 'Heritage Museum',
    residentNote: '“The fragrance greets you gently at the doorway — an unmistakable signature of old Mysuru.”',
  },
];

export interface ThenNowScene {
  id: string;
  label: string;
  eraBefore: string;
  eraAfter: string;
  title: string;
  beforeCaption: string;
  afterCaption: string;
  memoryQuote: string;
  memoryAuthor: string;
  imageUrl: string;
}

export const THEN_NOW_SCENES: ThenNowScene[] = [
  {
    id: 'streets',
    label: 'Old Streets vs Modern Streets',
    eraBefore: '1930s Archive View',
    eraAfter: 'Present-Day Mysuru',
    title: 'Sayyaji Rao Road & Devaraja Quarter',
    beforeCaption: 'Horse-drawn jutkas, shaded verandas, and quiet limestone arcades lined the morning bazaar.',
    afterCaption: 'Bustling heritage avenues connecting Devaraja Market, brassware shops, and daily commuters.',
    memoryQuote:
      '“As children, we walked from Agrahara to Devaraja Market just to smell fresh jasmine and hear the clock tower chime.”',
    memoryAuthor: 'Long-time resident, Devaraja Mohalla',
    imageUrl:
      'https://images.openai.com/static-rsc-4/xFDtmuP-8dsGMyBxta_zNJInM_5yHDbegnibLkolPR0Vk4PtwAiGTRF9X1zOqKYdg-Am6Q6VJAJYoNQxCyXZXUJ64lOMHuh4ToSATeGFuURuvT-dmNqR5-pzJrAA3jHTa-KuiRu-iPDhP657Muevore0NnR4zN8Qs1yU4tWSE?purpose=inline',
  },
  {
    id: 'workshops',
    label: 'Traditional Workshops vs Today',
    eraBefore: '1950s Atelier',
    eraAfter: 'Living Workshop',
    title: 'Mandi Mohalla & Agrahara Craft Lanes',
    beforeCaption: 'Oil-lamp benches where rosewood carvers and Ganjifa painters shaped heirloom decks solely by hand.',
    afterCaption: 'The same family techniques now documented with QR provenance passports for curious travelers.',
    memoryQuote:
      '“The tools haven’t changed much in seventy years — only the visitors now come asking how each piece is born.”',
    memoryAuthor: 'Craft quarter neighbor, Mandi Mohalla',
    imageUrl:
      'https://images.openai.com/static-rsc-4/Te4il7QcC2QJ8R7hl9YLOxAnLHBhr5GuP6JZHbRdrvty5xIbxjLmBXBE6swYypG2XRqoXBtbC4zsOmwdPmQ5ET2M8PZa1ZsirlksXVQYjapTbNgoi8qfyf9bB1AAAixDL3gW4q3afMLTnAQmI-KsGUFnfhgyt9A7GM4dPb6aaUM?purpose=inline',
  },
  {
    id: 'buildings',
    label: 'Historical Buildings vs Current',
    eraBefore: 'Wadiyar Era',
    eraAfter: 'Preserved Landmark',
    title: 'Heritage Mansions & Royal Galleries',
    beforeCaption: 'Courtyard residences built with lime mortar, Burma teak pillars, and hand-painted ceilings.',
    afterCaption: 'Restored museums and doll galleries welcoming a new generation of slow travelers.',
    memoryQuote:
      '“Even when the city expands around them, stepping through these carved wooden doors slows the clock right down.”',
    memoryAuthor: 'Heritage walker, Nazarbad',
    imageUrl:
      'https://images.openai.com/static-rsc-4/I2tLc4PvUuFurnMgXBzsRFZ1_VXZYkd2HD_d16jOAFzLLXw0ZRJah1hOJ98f2vVQ7Ft21Dd7Zbq5M-6atjcoxcOQ_jDTwFvk1PYCN63qDWQVyAmKepJ8rnneW4Nx9eF0Bhe2-DRP4ziVXUlS6JBtWmkHvtbxdj7vQfLzKeklOxM?purpose=inline',
  },
];

export const CHRONICLE_DISPATCHES = [
  {
    issue: 'Vol. IV · No. 12',
    date: 'Heritage Desk',
    headline: 'Beyond the Illuminated Facade: Why Agrahara’s Stone Carvers Work in Silence',
    excerpt:
      'Just ten minutes south of the palace gates, soapstone dust settles across sunlit doorsteps where temple geometry is still measured by eye and chord.',
  },
  {
    issue: 'Vol. IV · No. 13',
    date: 'Craft Notes',
    headline: 'From Royal Courts to Tabletop: The Quiet Revival of Mysuru Ganjifa Decks',
    excerpt:
      'Hand-cut circular cards layered in tamarind paste and natural mineral pigment continue to anchor one of South India’s rarest painted games.',
  },
  {
    issue: 'Vol. IV · No. 14',
    date: 'City Memory',
    headline: 'Bombe Habba All Year: Inside the Doll Galleries Preserving Local Folklore',
    excerpt:
      'What once unfolded only during autumn festivities now greets visitors in quiet neighborhood rooms filled with terracotta, silk, and storytelling.',
  },
];
