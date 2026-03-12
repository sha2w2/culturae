import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Music, Utensils, RefreshCw, X } from "lucide-react";
import { QuizResults } from "./QuizResults";
import { COUNTRY_TO_REGION } from "../data/atlasData";
import { saveQuizResult, clearQuizResultsByType } from "../utils/userData";
import { playTick } from "../utils/sounds";
import { useLivingEcosystem } from "./LivingEcosystemProvider";

type Question = {
  id: number;
  text: string;
  options: {
    label: string;
    latin: string;
    score: Record<string, number>;
  }[];
};

type Result = {
  title: string;
  latin: string;
  description: string;
  culturalOrigin: string;
  recommendation: string;
};

interface DiscoveryQuizProps {
  type: "music" | "food";
  mode: "personality" | "taste";
  onClose: () => void;
}

const MUSIC_PERSONALITY_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "How do you prefer to spend a free Saturday evening?",
    options: [
      { label: "Quiet, deep conversation with one close friend", latin: "Anima Quieta", score: { mellow: 1 } },
      { label: "Working on a hands-on project or helping family", latin: "Labor Sincerus", score: { unpretentious: 1 } },
      { label: "Attending a gallery or complex theater performance", latin: "Intellectus", score: { sophisticated: 1 } },
      { label: "High-energy protest or high-stakes sporting event", latin: "Vis Intensa", score: { intense: 1 } },
      { label: "Meeting a large group to find the best party", latin: "Convivium", score: { contemporary: 1 } },
    ],
  },
  {
    id: 2,
    text: "When you see a new piece of art, what captures you first?",
    options: [
      { label: "The warmth and emotional story it tells", latin: "Narratio Cordis", score: { mellow: 1 } },
      { label: "The honesty and clear, recognizable subject matter", latin: "Veritas Simplex", score: { unpretentious: 1 } },
      { label: "The technical skill and hidden layers of meaning", latin: "Ars Subtilis", score: { sophisticated: 1 } },
      { label: "The raw power and provocative nature", latin: "Potentia Cruda", score: { intense: 1 } },
      { label: "The modern style and how 'cool' or trendy it looks", latin: "Moda Nova", score: { contemporary: 1 } },
    ],
  },
  {
    id: 3,
    text: "What is your ideal way to handle a stressful day?",
    options: [
      { label: "Listening to someone who understands and comforts", latin: "Solacium", score: { mellow: 1 } },
      { label: "Sticking to routine and doing simple, familiar chores", latin: "Ritus Constans", score: { unpretentious: 1 } },
      { label: "Diving into a difficult puzzle or complex book", latin: "Aenigma Mentis", score: { sophisticated: 1 } },
      { label: "Finding a way to vent frustration loudly and physically", latin: "Eruptio", score: { intense: 1 } },
      { label: "Surrounding myself with upbeat people and loud energy", latin: "Energia Socialis", score: { contemporary: 1 } },
    ],
  },
  {
    id: 4,
    text: "How do you feel about the 'Old Ways' vs. 'New Trends'?",
    options: [
      { label: "I prefer things that feel timeless and human", latin: "Aeterna Humanitas", score: { mellow: 1 } },
      { label: "I believe we should stick to classics and respect tradition", latin: "Traditio Sacra", score: { unpretentious: 1 } },
      { label: "I love things that are avant-garde and push limits", latin: "Terminus Novus", score: { sophisticated: 1 } },
      { label: "I like things that disrupt old ways and make bold statements", latin: "Rebellio Fortis", score: { intense: 1 } },
      { label: "I always want the newest, most modern version", latin: "Modernus Maximus", score: { contemporary: 1 } },
    ],
  },
  {
    id: 5,
    text: "Which of these landscapes would you choose for a vacation?",
    options: [
      { label: "A peaceful, hidden beach with calm, lapping waves", latin: "Pax Aquarum", score: { mellow: 1 } },
      { label: "A wide-open countryside with rolling hills and farms", latin: "Rus Pastorale", score: { unpretentious: 1 } },
      { label: "A historic European city filled with intricate architecture", latin: "Urbs Antiqua", score: { sophisticated: 1 } },
      { label: "A jagged, volcanic terrain with dark and moody atmosphere", latin: "Terra Ignea", score: { intense: 1 } },
      { label: "A bright, neon-lit metropolis that never sleeps", latin: "Civitas Lucens", score: { contemporary: 1 } },
    ],
  },
  {
    id: 6,
    text: "If you were a performer, what would be your 'vibe' on stage?",
    options: [
      { label: "Gentle and intimate, making the audience feel like family", latin: "Familia Intima", score: { mellow: 1 } },
      { label: "Authentic and steady, playing songs people know and love", latin: "Fidelis Cantus", score: { unpretentious: 1 } },
      { label: "Precise and impressive, showing off master-level skill", latin: "Virtus Magistri", score: { sophisticated: 1 } },
      { label: "Wild and rebellious, shaking up the crowd's expectations", latin: "Tumultus Liber", score: { intense: 1 } },
      { label: "Electric and fun, keeping everyone moving and hyped", latin: "Saltatio Electrica", score: { contemporary: 1 } },
    ],
  },
  {
    id: 7,
    text: "How do you prefer to process information?",
    options: [
      { label: "Through stories and how they impact people's feelings", latin: "Fabula Empathica", score: { mellow: 1 } },
      { label: "Through clear facts and straightforward instructions", latin: "Claritas Facti", score: { unpretentious: 1 } },
      { label: "Through systems, logic, and identifying complex patterns", latin: "Systema Logica", score: { sophisticated: 1 } },
      { label: "Through trial by fire—experiencing intensity directly", latin: "Experientia Ignis", score: { intense: 1 } },
      { label: "Through social discussion and seeing what everyone thinks", latin: "Consensus Populi", score: { contemporary: 1 } },
    ],
  },
  {
    id: 8,
    text: "What kind of movies do you usually pick?",
    options: [
      { label: "Heartwarming dramas that explore human relationships", latin: "Drama Cordiale", score: { mellow: 1 } },
      { label: "Inspiring true stories or classic Westerns/Heritage films", latin: "Historia Vera", score: { unpretentious: 1 } },
      { label: "Mind-bending sci-fi or complex political thrillers", latin: "Mysterium Cerebri", score: { sophisticated: 1 } },
      { label: "Dark, gritty films or high-impact action movies", latin: "Actio Violenta", score: { intense: 1 } },
      { label: "Fast-paced comedies or modern blockbusters", latin: "Comoedia Rapida", score: { contemporary: 1 } },
    ],
  },
  {
    id: 9,
    text: "In your opinion, what is the main purpose of music/art?",
    options: [
      { label: "To provide comfort and help us empathize with others", latin: "Empathia", score: { mellow: 1 } },
      { label: "To preserve our culture and remind us of our roots", latin: "Radix Culturae", score: { unpretentious: 1 } },
      { label: "To demonstrate human genius and explore new ideas", latin: "Genius Humanus", score: { sophisticated: 1 } },
      { label: "To provide release for our darkest and strongest emotions", latin: "Catharsis", score: { intense: 1 } },
      { label: "To bring people together and celebrate the moment", latin: "Celebratio Vitae", score: { contemporary: 1 } },
    ],
  },
  {
    id: 10,
    text: "What's your internal 'tempo' on a typical workday?",
    options: [
      { label: "Flowing—I move gently from one thing to the next", latin: "Fluxus Placidus", score: { mellow: 1 } },
      { label: "Reliable—I work at a steady, consistent, traditional pace", latin: "Constantia", score: { unpretentious: 1 } },
      { label: "Focused—I get lost in deep, complex problem-solving", latin: "Concentratio", score: { sophisticated: 1 } },
      { label: "Erratic—I work in intense bursts of high energy", latin: "Impetus Fervidus", score: { intense: 1 } },
      { label: "Active—I'm constantly moving and talking to others", latin: "Motus Perpetuus", score: { contemporary: 1 } },
    ],
  },
];

const MUSIC_TASTE_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "When listening to a lead guitar, what grabs your attention?",
    options: [
      { label: "Fast, interlocking patterns against a heavy bass", latin: "Tacticus Rhythmicus", score: { percussive: 1 } },
      { label: "Slides between notes and unusual, 'exotic' scales", latin: "Scala Exotica", score: { modal: 1 } },
      { label: "Raw, acoustic, and 'unpolished' sound", latin: "Sonus Crudus", score: { timbral: 1 } },
      { label: "Echoes and delay creating vast, spacious atmosphere", latin: "Spatium Vastum", score: { ambient: 1 } },
      { label: "Loud, distorted, and played with aggressive energy", latin: "Energia Violenta", score: { kinetic: 1 } },
    ],
  },
  {
    id: 2,
    text: "What kind of 'Vocal Style' do you find most interesting?",
    options: [
      { label: "Rhythmic 'chanting' that stays perfectly in time with drums", latin: "Cantus Rhythmicus", score: { percussive: 1 } },
      { label: "Highly decorative singing with melodic 'curls' and slides", latin: "Ornamentum Vocis", score: { modal: 1 } },
      { label: "Rough, guttural, or 'textured' voices that sound ancient", latin: "Vox Antiqua", score: { timbral: 1 } },
      { label: "Soft, layering harmonies blending into one 'cloud'", latin: "Harmonia Nebulosa", score: { ambient: 1 } },
      { label: "High-pitched, powerful, and piercing vocals", latin: "Vox Potens", score: { kinetic: 1 } },
    ],
  },
  {
    id: 3,
    text: "If you were exploring a new city, which 'soundscape' would you follow?",
    options: [
      { label: "The steady, rhythmic 'clack' of machinery or a train", latin: "Mechanica Constans", score: { percussive: 1 } },
      { label: "The winding, solo song of a distant flute or street performer", latin: "Melodia Errante", score: { modal: 1 } },
      { label: "The crackling of a fire or the rustling of wind in trees", latin: "Natura Sonans", score: { timbral: 1 } },
      { label: "The low, constant hum of the city's background 'vibe'", latin: "Susurrus Urbis", score: { ambient: 1 } },
      { label: "The loud, chaotic buzz of a crowded market and brass horns", latin: "Tumultus Vivus", score: { kinetic: 1 } },
    ],
  },
  {
    id: 4,
    text: "How do you feel about 'Complexity' in music?",
    options: [
      { label: "I love when drums and bass are doing different things at once", latin: "Polyrhythmus", score: { percussive: 1 } },
      { label: "I love when the melody uses notes I've never heard before", latin: "Notae Novae", score: { modal: 1 } },
      { label: "I love when I can hear the physical 'grain' of the instrument", latin: "Textura Physica", score: { timbral: 1 } },
      { label: "I love when the sound is so deep I can get lost in it", latin: "Profunditas Immersiva", score: { ambient: 1 } },
      { label: "I love when the music is so fast it feels overwhelming", latin: "Velocitas Maxima", score: { kinetic: 1 } },
    ],
  },
  {
    id: 5,
    text: "Which of these 'Antarctic' sounds would you find most beautiful?",
    options: [
      { label: "The 'Bergy Seltzer'—percussive crackling of melting ice", latin: "Glacies Percussiva", score: { percussive: 1 } },
      { label: "The 'singing' of shifting glaciers—haunting, whistling tones", latin: "Cantus Glacialis", score: { modal: 1 } },
      { label: "The 'Bio-Acoustics'—sci-fi, synthesizer-like songs of seals", latin: "Vox Animalis", score: { timbral: 1 } },
      { label: "The vast, desolate whistling of wind through radio towers", latin: "Ventus Desolatus", score: { ambient: 1 } },
      { label: "A high-energy heavy metal concert played in the snow", latin: "Metallum Nivale", score: { kinetic: 1 } },
    ],
  },
  {
    id: 6,
    text: "Pick a 'Cultural Cousin' to a modern instrument:",
    options: [
      { label: "I like Bass Guitar, so I'll try the Zambian Kalindula (Bass Harp)", latin: "Harpa Bassi", score: { percussive: 1 } },
      { label: "I like Jazz Saxophone, so I'll try the Indian Shehnai (Oboe)", latin: "Oboe Indicum", score: { modal: 1 } },
      { label: "I like Acoustic Guitar, so I'll try the West African Kora (Harp)", latin: "Kora Africana", score: { timbral: 1 } },
      { label: "I like Ambient Synths, so I'll try the Indonesian Gamelan", latin: "Gamelan Resonans", score: { ambient: 1 } },
      { label: "I like Punk Rock, so I'll try the Balkan Brass Band", latin: "Aeris Balcanica", score: { kinetic: 1 } },
    ],
  },
  {
    id: 7,
    text: "When a song has a 'Message,' how should it be delivered?",
    options: [
      { label: "Through sharp, rhythmic poetry that hits like a drum", latin: "Poesis Percussiva", score: { percussive: 1 } },
      { label: "Through long, emotional stories that wander through lyrics", latin: "Narratio Vagans", score: { modal: 1 } },
      { label: "Through raw, honest shouting or whispering that feels real", latin: "Veritas Cruda", score: { timbral: 1 } },
      { label: "Through a calm, repetitive 'mantra' that soothes the listener", latin: "Mantra Pacifica", score: { ambient: 1 } },
      { label: "Through a loud, powerful anthem that everyone can sing along to", latin: "Hymnus Potens", score: { kinetic: 1 } },
    ],
  },
  {
    id:8,
    text: "What is your preference for 'Rhythm'?",
    options: [
      { label: "'Asymmetrical'—I like when the rhythm is uneven and 'bounces'", latin: "Asymmetrica", score: { percussive: 1 } },
      { label: "'Circular'—I like when the melody loops in beautiful ways", latin: "Circularis", score: { modal: 1 } },
      { label: "'Organic'—I like when the rhythm feels like a natural heartbeat", latin: "Organica", score: { timbral: 1 } },
      { label: "'Static'—I like when there is no rhythm, just a deep drone", latin: "Staticus", score: { ambient: 1 } },
      { label: "'Driving'—I like a constant, high-speed 4/4 beat", latin: "Impulsus", score: { kinetic: 1 } },
    ],
  },
  {
    id: 9,
    text: "What kind of 'Acoustic Texture' do you prefer?",
    options: [
      { label: "Clean, sharp, and clicking", latin: "Acutus", score: { percussive: 1 } },
      { label: "Smooth, sliding, and liquid", latin: "Liquidus", score: { modal: 1 } },
      { label: "Buzzing, rattling, and 'earthy'", latin: "Terrestris", score: { timbral: 1 } },
      { label: "Shimmering, echoing, and airy", latin: "Aerius", score: { ambient: 1 } },
      { label: "Brassy, metallic, and loud", latin: "Metallicus", score: { kinetic: 1 } },
    ],
  },
  {
    id: 10,
    text: "What makes you want to 'Dance'?",
    options: [
      { label: "The challenge of finding the 'pocket' in a complex beat", latin: "Complexitas Rhythmica", score: { percussive: 1 } },
      { label: "The way my body moves to a winding, hypnotic melody", latin: "Melodia Hypnotica", score: { modal: 1 } },
      { label: "The feeling of a 'rootsy,' heavy acoustic stomp", latin: "Stomp Rusticus", score: { timbral: 1 } },
      { label: "I'd rather sway slowly or meditate than 'dance'", latin: "Meditatio", score: { ambient: 1 } },
      { label: "The sheer speed and communal energy of the crowd", latin: "Energia Communis", score: { kinetic: 1 } },
    ],
  },
];

const FOOD_PERSONALITY_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "You are at a large family gathering. What is your role at the table?",
    options: [
      { label: "Passing bowls and making sure everyone has enough to eat", latin: "Nutrix Generosa", score: { nurturing: 1 } },
      { label: "Explaining the history and unique ingredients of the dish", latin: "Sapiens Historicus", score: { adventurous: 1 } },
      { label: "Leading the toast and digging into the boldest, spiciest meat first", latin: "Audax Princeps", score: { bold: 1 } },
      { label: "Making sure the table is set properly and the meal starts on time", latin: "Ordinator", score: { disciplined: 1 } },
      { label: "Sitting in a quiet spot, enjoying a single, high-quality sweet treat", latin: "Contemplator Quietus", score: { emotional: 1 } },
    ],
  },
  {
    id: 2,
    text: "Which 'Texture' do you find most satisfying?",
    options: [
      { label: "Smooth and creamy—something that melts in your mouth", latin: "Cremosus", score: { nurturing: 1 } },
      { label: "A perfect balance of soft starch and firm, well-cooked protein", latin: "Aequilibrium", score: { disciplined: 1 } },
      { label: "Something unusual—fermented, slimy, or a complex 'crunch'", latin: "Textura Exotica", score: { adventurous: 1 } },
      { label: "Charred, crispy, and heavily seasoned with a lot of 'bite'", latin: "Ustus Acris", score: { bold: 1 } },
      { label: "Soft and warming—something that feels like a 'hug' for your stomach", latin: "Amplexus Caloris", score: { emotional: 1 } },
    ],
  },
  {
    id: 3,
    text: "If you were stuck at a remote research station, what would you miss most?",
    options: [
      { label: "The 'social ritual' of a Sunday roast with loved ones", latin: "Ritus Familiae", score: { nurturing: 1 } },
      { label: "Fresh, crisp vegetables and a perfectly balanced daily diet", latin: "Dieta Sana", score: { disciplined: 1 } },
      { label: "Trying a new restaurant with a menu I can't pronounce", latin: "Experientia Nova", score: { adventurous: 1 } },
      { label: "A massive, smoky BBQ with loud music and lots of spices", latin: "Festum Magnus", score: { bold: 1 } },
      { label: "My favorite specific chocolate or comfort snack for when I'm stressed", latin: "Dulce Refugium", score: { emotional: 1 } },
    ],
  },
  {
    id: 4,
    text: "How do you feel about 'Bitter' or 'Sour' flavors?",
    options: [
      { label: "I prefer them if they are mellowed out by sugar or cream", latin: "Amaritudo Temperata", score: { nurturing: 1 } },
      { label: "I appreciate them as part of a healthy, traditional meal", latin: "Sanitas Tradita", score: { disciplined: 1 } },
      { label: "I find them fascinating; they add 'depth' and 'sophistication'", latin: "Profunditas Saporis", score: { adventurous: 1 } },
      { label: "I like them as a sharp 'kick' to wake up my palate", latin: "Excitatio Acuta", score: { bold: 1 } },
      { label: "I find them too overwhelming; I prefer gentle, sweet, or salty notes", latin: "Dulcedo Mitis", score: { emotional: 1 } },
    ],
  },
  {
    id: 5,
    text: "Which Antarctic 'Luxury' sounds most appealing to you?",
    options: [
      { label: "A warm Mutton Stew shared with the whole crew", latin: "Stew Communis", score: { nurturing: 1 } },
      { label: "A 'Freshie' apple or carrot—simple, clean, and nutritious", latin: "Fructus Purus", score: { disciplined: 1 } },
      { label: "Frozen Fruit Compote—an unusual texture of tinned peaches", latin: "Composta Glacialis", score: { adventurous: 1 } },
      { label: "'Frostbite Chili'—extra spicy to feel the burn", latin: "Chili Gelidus", score: { bold: 1 } },
      { label: "Chilled Dulce de Leche—eaten straight from the tin for a sugar rush", latin: "Dulce Frigidus", score: { emotional: 1 } },
    ],
  },
  {
    id: 6,
    text: "What is your 'Kitchen Philosophy'?",
    options: [
      { label: "Cooking is a way to show love and bring people together", latin: "Amor in Culina", score: { nurturing: 1 } },
      { label: "Cooking should be efficient, organized, and follow the recipe", latin: "Methodus Perfecta", score: { disciplined: 1 } },
      { label: "Cooking is an art form and a way to experiment with the unknown", latin: "Ars Experimentalis", score: { adventurous: 1 } },
      { label: "The more flavor, salt, and heat, the better", latin: "Sapor Maximus", score: { bold: 1 } },
      { label: "I cook what I need to feel better in the moment", latin: "Remedium Animi", score: { emotional: 1 } },
    ],
  },
  {
    id: 7,
    text: "Pick a 'Starch' style:",
    options: [
      { label: "Creamy mashed potatoes or soft, buttery bread", latin: "Amylum Molle", score: { nurturing: 1 } },
      { label: "Steamed rice or a solid, neutral maize porridge (Sadza)", latin: "Sadza Firma", score: { disciplined: 1 } },
      { label: "Fermented dough or a complex, multi-grain sourdough", latin: "Panis Fermentatus", score: { adventurous: 1 } },
      { label: "Spicy, seasoned fries or a 'maximalist' loaded potato", latin: "Solanum Conditum", score: { bold: 1 } },
      { label: "A single, high-carb pastry or a sweet bun", latin: "Dulciarium", score: { emotional: 1 } },
    ],
  },
  {
    id: 8,
    text: "How do you react to 'Extreme' spice?",
    options: [
      { label: "I'll try it if everyone else is, but I prefer it mild", latin: "Mitis Socialis", score: { nurturing: 1 } },
      { label: "I eat it if it has traditional health benefits", latin: "Medicina Tradita", score: { disciplined: 1 } },
      { label: "I love the unique chemical 'buzz' and the complexity of the chili", latin: "Complexitas Capsici", score: { adventurous: 1 } },
      { label: "Bring it on! I love the challenge and the adrenaline", latin: "Provocatio Fortis", score: { bold: 1 } },
      { label: "No thank you; it's too much for my system to handle", latin: "Sensitivus", score: { emotional: 1 } },
    ],
  },
  {
    id: 9,
    text: "Your ideal 'Cold Drink' is...",
    options: [
      { label: "A cold glass of milk or a smooth, sweet milkshake", latin: "Lac Dulce", score: { nurturing: 1 } },
      { label: "A glass of plain, ice-cold water or simple fruit juice", latin: "Aqua Pura", score: { disciplined: 1 } },
      { label: "A tangy, tart, and exotic Baobab fruit juice (Mawuyu)", latin: "Succus Baobab", score: { adventurous: 1 } },
      { label: "A fizzy, caffeinated energy drink or a bold ginger beer", latin: "Potio Energetica", score: { bold: 1 } },
      { label: "A ritualistic, ice-cold shot of vodka or a sugary soda", latin: "Vodka Ritualis", score: { emotional: 1 } },
    ],
  },
  {
    id: 10,
    text: "What is the most important part of a meal?",
    options: [
      { label: "The company—who I am eating with", latin: "Societas", score: { nurturing: 1 } },
      { label: "The nutrition—how it fuels my body", latin: "Nutritio", score: { disciplined: 1 } },
      { label: "The novelty—trying something I've never had", latin: "Novitas", score: { adventurous: 1 } },
      { label: "The intensity—the explosion of flavor and heat", latin: "Intensitas", score: { bold: 1 } },
      { label: "The comfort—how it makes me feel inside", latin: "Solacium", score: { emotional: 1 } },
    ],
  },
];

const FOOD_TASTE_QUESTIONS: Question[] = [
  {
    id: 1,
    text: "What kind of 'Texture' truly excites your palate?",
    options: [
      { label: "Smooth and creamy—melting on the tongue", latin: "Cremositas", score: { nurturing: 1 } },
      { label: "Firm and structured—a clear 'bite' you can trust", latin: "Firmitas", score: { disciplined: 1 } },
      { label: "Unusual and challenging—slimy, fermented, or 'squeaky'", latin: "Textura Insolita", score: { adventurous: 1 } },
      { label: "Charred and crispy—maximum crunch and heat", latin: "Crustatus", score: { bold: 1 } },
      { label: "Soft and warming—like a gentle hug for the stomach", latin: "Mollitudo", score: { emotional: 1 } },
    ],
  },
  {
    id: 2,
    text: "How do you prefer your primary 'Flavor Profile'?",
    options: [
      { label: "Mild and unifying—flavors that bring everyone together", latin: "Unificatus", score: { nurturing: 1 } },
      { label: "Clean and balancedI can taste each ingredient separately", latin: "Aequilibrium Purum", score: { disciplined: 1 } },
      { label: "Complex and layered—bitter, sour, or 'Swicy' (sweet-spicy)", latin: "Stratificatus", score: { adventurous: 1 } },
      { label: "Intense and bold—heavy spice, salt, and high fat", latin: "Intensitas Fortis", score: { bold: 1 } },
      { label: "Sweet and safe—minimal bitterness or sharp notes", latin: "Dulcedo Secura", score: { emotional: 1 } },
    ],
  },
  {
    id: 3,
    text: "Pick the 'Crunch' that speaks to you:",
    options: [
      { label: "A shared basket of soft, warm bread", latin: "Panis Communis", score: { nurturing: 1 } },
      { label: "A clean, crisp salad with fresh vegetables", latin: "Viriditas Recens", score: { disciplined: 1 } },
      { label: "Antarctic Hardtack crumbled into stew for novelty", latin: "Panis Durus", score: { adventurous: 1 } },
      { label: "Heavily charred, smoky meat from a Braai fire", latin: "Caro Fumigata", score: { bold: 1 } },
      { label: "A simple buttered biscuit or soft pastry", latin: "Panis Butyratus", score: { emotional: 1 } },
    ],
  },
  {
    id: 4,
    text: "What is your relationship with 'The Burn' (spice/heat)?",
    options: [
      { label: "I prefer warmth, not heat—like mild curry or ginger", latin: "Calor Mitis", score: { nurturing: 1 } },
      { label: "I appreciate traditional spices used for health, not shock", latin: "Medicina Condita", score: { disciplined: 1 } },
      { label: "I love the complex chemistry of chili—the 'Swicy' dialogue", latin: "Capsicum Complexus", score: { adventurous: 1 } },
      { label: "Bring maximum heat—Nashville Hot, Frostbite Chili, Suya", latin: "Ignis Maximus", score: { bold: 1 } },
      { label: "I avoid it entirely—too overwhelming for my system", latin: "Refugium ab Igne", score: { emotional: 1 } },
    ],
  },
  {
    id: 5,
    text: "Choose your ideal 'Tang' (acidic/sour element):",
    options: [
      { label: "A gentle sour cream or yogurt to soften the dish", latin: "Aciditas Temperata", score: { nurturing: 1 } },
      { label: "A squeeze of fresh lemon for balance and health", latin: "Citrus Salubris", score: { disciplined: 1 } },
      { label: "High-acid Ceviche, Zobo, or fermented pickles", latin: "Aciditas Fermentata", score: { adventurous: 1 } },
      { label: "Sharp vinegar-based hot sauce or kimchi with kick", latin: "Acetum Acris", score: { bold: 1 } },
      { label: "I prefer minimal acid—it's too sharp for me", latin: "Sine Acido", score: { emotional: 1 } },
    ],
  },
  {
    id: 6,
    text: "What kind of 'Cream' do you crave?",
    options: [
      { label: "Rich peanut butter sauce (Muboora-style) for sharing", latin: "Butyrum Arachidis", score: { nurturing: 1 } },
      { label: "A measured amount of olive oil or ghee for nutrition", latin: "Oleum Rationalis", score: { disciplined: 1 } },
      { label: "Fermented cheese with strong, funky complexity", latin: "Caseus Fermentatus", score: { adventurous: 1 } },
      { label: "Heavy, fatty cuts of meat or full-fat dairy", latin: "Pinguitudo Densa", score: { bold: 1 } },
      { label: "Sweet, simple butter or smooth chocolate", latin: "Butyrum Dulce", score: { emotional: 1 } },
    ],
  },
  {
    id: 7,
    text: "How should your 'Starch' be prepared?",
    options: [
      { label: "Creamy mashed or soft risotto—comforting and shared", latin: "Amylum Crematum", score: { nurturing: 1 } },
      { label: "Plain Sadza, steamed rice, or baked potato—reliable fuel", latin: "Amylum Purum", score: { disciplined: 1 } },
      { label: "Fermented sourdough or exotic grains like quinoa", latin: "Amylum Fermentatum", score: { adventurous: 1 } },
      { label: "Loaded with toppings, spice, or charred to maximum flavor", latin: "Amylum Conditum", score: { bold: 1 } },
      { label: "A sweet pastry, soft bun, or high-carb comfort", latin: "Amylum Dulce", score: { emotional: 1 } },
    ],
  },
  {
    id: 8,
    text: "Pick an 'Antarctic Luxury' that appeals to you:",
    options: [
      { label: "Mutton Stew—heavy, fatty, and shared with the whole crew", latin: "Stew Ovinus", score: { nurturing: 1 } },
      { label: "A 'Freshie' salad—rare, clean, and valued for nutrition", latin: "Salata Rara", score: { disciplined: 1 } },
      { label: "Hoosh with Hardtack—the acquired taste of survival texture", latin: "Hoosh Durum", score: { adventurous: 1 } },
      { label: "Frostbite Chili—extra-spicy to thaw the internal organs", latin: "Chili Glaciale", score: { bold: 1 } },
      { label: "Chilled Dulce de Leche—straight from the tin for a sugar rush", latin: "Dulce Congelatum", score: { emotional: 1 } },
    ],
  },
  {
    id: 9,
    text: "What is your philosophy on 'Fermentation'?",
    options: [
      { label: "I like it when it's mild—like yogurt or soft cheese", latin: "Fermentatio Mitis", score: { nurturing: 1 } },
      { label: "I appreciate traditional fermentation for digestive health", latin: "Fermentatio Salubris", score: { disciplined: 1 } },
      { label: "I love extreme funk—stinky cheese, kimchi, or natto", latin: "Fermentatio Extrema", score: { adventurous: 1 } },
      { label: "Give me fermentation with heat—hot sauce or spicy pickles", latin: "Fermentatio Ardens", score: { bold: 1 } },
      { label: "I find fermented foods too intense and prefer fresh", latin: "Recens Tantum", score: { emotional: 1 } },
    ],
  },
  {
    id: 10,
    text: "What makes a meal truly 'Complete' for you?",
    options: [
      { label: "When it brings people together around a shared table", latin: "Convivium Perfectum", score: { nurturing: 1 } },
      { label: "When I can see clear portions: starch, protein, and vegetable", latin: "Structura Clara", score: { disciplined: 1 } },
      { label: "When I've tried something I've never tasted before", latin: "Novitas Gustus", score: { adventurous: 1 } },
      { label: "When my mouth is buzzing with intense, bold flavors", latin: "Intensitas Sensoria", score: { bold: 1 } },
      { label: "When it soothes my mood and makes me feel safe inside", latin: "Pax Interna", score: { emotional: 1 } },
    ],
  },
];

const RECOMMENDATIONS: Record<string, Result> = {
  // MUSIC Model - Personality Results
  mellow: {
    title: "The Empathetic Soul",
    latin: "Anima Empathetica",
    description: "Driven by high agreeableness and empathy. You seek music that is relaxing, acoustic, and emotionally deep. You value social connection and communal harmony.",
    culturalOrigin: "South Africa • Portugal • West Africa",
    recommendation: "Isicathamiya (Choral harmonies) • Fado (Soulful emotion) • Kora music (Meditative melodies)",
  },
  unpretentious: {
    title: "The Sincere Traditionalist",
    latin: "Traditor Sincerus",
    description: "Driven by conscientiousness and a love for 'the roots.' You prefer music that is sincere, uncomplicated, and reflects traditional or rural values.",
    culturalOrigin: "Zambia • USA • Japan",
    recommendation: "Kalindula (Traditional village music) • Bluegrass (Acoustic storytelling) • Enka (Songs of the people)",
  },
  sophisticated: {
    title: "The Intellectual Explorer",
    latin: "Explorator Intellectualis",
    description: "Driven by high openness and systemizing traits. You crave complexity, instrumental virtuosity, and music that challenges the brain with intricate patterns.",
    culturalOrigin: "Zimbabwe • India • Global",
    recommendation: "Chimurenga (Complex rhythms) • Hindustani Classical (Mathematical virtuosity) • Jazz Fusion",
  },
  intense: {
    title: "The Raw Truth-Seeker",
    latin: "Quaesitor Veritatis",
    description: "Driven by neuroticism or high-openness rebellion. You use music as a cathartic release, gravitating toward forceful, loud, or highly dramatic sounds.",
    culturalOrigin: "Algeria • Argentina • New Zealand",
    recommendation: "Raï (Rebellious emotion) • Tango (Dramatic tension) • Haka (Powerful catharsis)",
  },
  contemporary: {
    title: "The Vibrant Socialite",
    latin: "Socius Vibrans",
    description: "Driven by extraversion and a search for high arousal. You want rhythmic, upbeat, and modern sounds that are perfect for social settings and dancing.",
    culturalOrigin: "Zimbabwe • South Africa • Nigeria",
    recommendation: "Sungura (Modern guitar dance) • Kwaito (Urban house rhythms) • Afrobeats (Electric social music)",
  },
  
  // MUSIC Model - Taste Results
  percussive: {
    title: "The Percussive Tactician",
    latin: "Tacticus Rhythmicus",
    description: "Your brain rewards 'Prediction Errors' in rhythm. You enjoy polyrhythms and syncopation—where beats interlock like a puzzle.",
    culturalOrigin: "Zimbabwe • Ghana • South Africa • Brazil • Argentina",
    recommendation: "Sungura (Fast-tempo guitar) • Ewe Drumming • Mbaqanga (Zulu bass) • Batucada • Malambo (Rhythmic footwork)",
  },
  modal: {
    title: "The Modal Voyager",
    latin: "Viator Modalis",
    description: "You are drawn to microtonality and non-Western scales. You enjoy melodic sliding and ornaments that don't fit into standard Western boxes.",
    culturalOrigin: "Ethiopia • Mali • India • Middle East • Vietnam • Spain",
    recommendation: "Ethiopian Jazz (Unique modes) • Saharan Blues • Hindustani/Carnatic Ragas • Arabic Maqam • Hát Văn • Flamenco",
  },
  timbral: {
    title: "The Timbral Rawist",
    latin: "Rawist Timbralis",
    description: "You prefer the spectral richness of organic, unpolished sounds. You seek out the buzzing of a thumb piano, the rasp of a voice, or the thump of a hollowed log.",
    culturalOrigin: "Zimbabwe • Canada • Scandinavia • Mongolia • Antarctica",
    recommendation: "Mbira (Buzzing thumb piano) • Chimurenga • Inuit Throat Singing • Sami Joik • Tuvan Throat Singing • Morin Khuur • Bio-Acoustics (Seal songs)",
  },
  ambient: {
    title: "The Ambient Meditator",
    latin: "Meditator Ambiens",
    description: "You enjoy sonic immersion. You value the space between notes and the droning vibration of long-held sounds.",
    culturalOrigin: "South Africa • West Africa • Indonesia • Japan • Antarctica",
    recommendation: "Isicathamiya (Gentle choral) • Kora music (Melodic harp) • Javanese Gamelan (Shimmering bronze) • Gagaku (Slow court music) • Glacial Wind Soundscapes",
  },
  kinetic: {
    title: "The Kinetic Maximalist",
    latin: "Maximalist Kineticus",
    description: "You seek acoustic power. You want high-frequency energy, loud brass, fast tempos, and a 'wall of sound' that feels physically energizing.",
    culturalOrigin: "Nigeria • South Africa • Eastern Europe • Antarctica • Brazil",
    recommendation: "Afrobeats (High energy) • Kwaito (House) • Juju Music • Balkan Brass • Heavy Metal (Freeze 'Em All culture) • Samba • Salsa/Merengue",
  },
  
  // Food Personality Results
  nurturing: {
    title: "The Harmonious Nurturer",
    latin: "Nutrix Harmonica",
    description: "You seek 'Comfort Logic.' Your brain craves foods that are warm, soft, and easy to share. You prefer creamy textures and mild, sweet-savory balances that foster a sense of social safety and communal belonging.",
    culturalOrigin: "Africa • Antarctica • South America • Europe",
    recommendation: "Muboora (Pumpkin leaves with peanut butter) • Mutton Stew (Warming & fatty) • Empanadas (Communal soft dough) • Borscht with Sour Cream",
  },
  disciplined: {
    title: "The Disciplined Traditionalist",
    latin: "Traditor Disciplinatus",
    description: "You value 'Structural Satiety.' You prefer balanced, wholesome, and time-tested meals. You like a clear distinction between starch, protein, and veg, and you appreciate foods that provide long-term energy.",
    culturalOrigin: "Africa • Antarctica • Asia",
    recommendation: "Sadza/Pap/Papa (Neutral maize starch) • Boerewors & Chuck (Braai proteins) • Freshie Salad (Hydroponic lettuce) • Steamed Fish and Rice",
  },
  adventurous: {
    title: "The Sensory Adventurer",
    latin: "Adventurator Sensorius",
    description: "You seek 'Flavor Novelty.' You are drawn to complex, 'fussy,' or unusual ingredients. You enjoy bitter compounds, fermented tangs, and aesthetic presentation. You view eating as an intellectual and sensory exploration.",
    culturalOrigin: "Africa • Antarctica • North America • Asia",
    recommendation: "Mawuyu (Baobab juice—tangy citrus) • Frozen Fruit Compote (Unusual texture) • Fermented Pickles or Kimchi • Fermented Soy or Seaweed (Umami depth)",
  },
  bold: {
    title: "The Bold High-Roller",
    latin: "Audax Maximus",
    description: "You crave 'Stimulation Maximalism.' You seek high-arousal foods: intense spice, high-fat content, charred smokiness, and heavy salt. You love the 'buzz' of a crowded meal and flavors that 'pop' immediately.",
    culturalOrigin: "Africa • Antarctica • North America • South America",
    recommendation: "Braai Chuck (Charred over camel-thorn wood) • Frostbite Chili (Extra-spicy thaw) • Nashville Hot Chicken or Buffalo Wings • Spiced Chorizo",
  },
  emotional: {
    title: "The Emotional Purist",
    latin: "Purista Emotivus",
    description: "You seek 'Internal Regulation.' You are often a 'supertaster' with high sensitivity to bitter or sharp notes. You use food to regulate your mood, often reaching for high-glucose 'luxury' items or deep, warming 'thaw' foods to combat stress.",
    culturalOrigin: "Antarctica • Europe • Global",
    recommendation: "Chilled Dulce de Leche (Glucose spike) • Iced Vodka (Vostok-style ritual) • Pastries and Chocolates • Mild 'Safe' Foods (Buttered pasta, plain bread)",
  },
  
  // Food Taste Results (All 7 Continents - The Master Recommendation Library)
  // Using same keys as personality (nurturing, disciplined, adventurous, bold, emotional) with continent-specific recommendations
};

const bouncyEasing = [0.68, -0.55, 0.265, 1.55];

export function DiscoveryQuiz({ type, mode, onClose }: DiscoveryQuizProps) {
  const { addLiveEntry } = useLivingEcosystem();
  const questions = useMemo(() => {
    if (type === "music") return mode === "personality" ? MUSIC_PERSONALITY_QUESTIONS : MUSIC_TASTE_QUESTIONS;
    return mode === "personality" ? FOOD_PERSONALITY_QUESTIONS : FOOD_TASTE_QUESTIONS;
  }, [type, mode]);

  const [currentStep, setCurrentStep] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);
  const [selectedResultIndex, setSelectedResultIndex] = useState(0);
  const [showOtherProfiles, setShowOtherProfiles] = useState(false);

  const handleOptionSelect = (score: Record<string, number>) => {
    const newScores = { ...scores };
    Object.entries(score).forEach(([key, val]) => {
      newScores[key] = (newScores[key] || 0) + val;
    });
    setScores(newScores);

    // Log the answer to the Scholar's Ledger
    const option = questions[currentStep].options.find(
      (o) => JSON.stringify(o.score) === JSON.stringify(score)
    );
    if (option) {
      addLiveEntry({
        text: `${option.latin} (Q${currentStep + 1})`,
        icon: type === "music" ? "note" : "fork",
      });
    }

    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
      playTick();
    } else {
      setFinished(true);
    }
  };

  const rankedResults = useMemo(() => {
    if (!finished) return [];
    
    const total = Object.values(scores).reduce((sum, val) => sum + val, 0);
    const ranked = Object.entries(scores)
      .map(([key, value]) => ({
        key,
        score: value,
        percentage: Math.round((value / total) * 100),
        result: RECOMMENDATIONS[key]
      }))
      .filter(item => item.result) // Only include valid results
      .sort((a, b) => b.score - a.score);
    
    return ranked;
  }, [finished, scores]);

  const selectedResult = rankedResults[selectedResultIndex];

  useEffect(() => {
    if (!finished || rankedResults.length === 0) return;
    // Clear previous results of this quiz type before saving new ones
    clearQuizResultsByType(type);
    // Save each dominant result's cultural regions to localStorage
    const dominant = rankedResults[0];
    const countries = dominant.result.culturalOrigin.split(/\s*•\s*/);
    const savedRegionIds = new Set<string>();
    for (const country of countries) {
      const regionId = COUNTRY_TO_REGION[country.trim()];
      if (regionId && !savedRegionIds.has(regionId)) {
        savedRegionIds.add(regionId);
        saveQuizResult({
          type,
          regionId,
          regionName: country.trim(),
          resultTitle: dominant.result.title,
          percentage: dominant.percentage,
          summary: dominant.result.recommendation,
          date: new Date().toISOString(),
        });
      }
    }
    // Notify the ecosystem of new data
    window.dispatchEvent(new CustomEvent("culturae-data-update"));
  }, [finished, rankedResults, type]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        className="relative w-full bg-c-parchment rounded-lg shadow-2xl border-2 border-c-sepia/30 overflow-hidden"
        style={{
          backgroundImage: "url('https://www.transparenttextures.com/patterns/parchment.png')",
          maxWidth: "min(90vw, calc(90vh * 16 / 9))",
          aspectRatio: "16 / 9",
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 text-c-sepia/60 hover:text-c-sepia transition-colors z-10"
        >
          <X size={20} />
        </button>

        <div className="p-6 h-full flex flex-col items-center justify-center overflow-hidden">
          {!finished ? (
            <div className="w-full h-full flex flex-col justify-center">
              <div className="text-center mb-6">
                <span className="text-[9px] uppercase tracking-[0.3em] text-c-sepia/60 block mb-1 font-serif">
                  Step {currentStep + 1} of {questions.length}
                </span>
                <h2 className="text-xl md:text-2xl font-serif text-c-ink italic px-8">
                  {questions[currentStep].text}
                </h2>
              </div>

              {/* 3-2 Pyramid Layout */}
              <div className="flex flex-col gap-4 px-8">
                {/* Top Row - 3 Buttons */}
                <div className="grid grid-cols-3 gap-4">
                  {questions[currentStep].options.slice(0, 3).map((option, idx) => (
                    <motion.button
                      key={idx}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + idx * 0.1, ease: bouncyEasing }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleOptionSelect(option.score)}
                      className="group relative flex flex-col items-center p-6 rounded-full border-2 border-c-sepia/20 bg-c-parchment-dark hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all duration-300 shadow-lg"
                    >
                      {/* Golden Glow on Hover */}
                      <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" 
                           style={{ boxShadow: "0 0 30px 10px rgba(212, 168, 48, 0.3)" }} />
                      
                      <span className="text-[9px] uppercase tracking-widest text-c-sepia/50 mb-1 font-serif group-hover:text-c-sepia/80 transition-colors">
                        {option.latin}
                      </span>
                      <span className="text-sm font-serif text-c-warm font-bold group-hover:text-c-ink transition-colors text-center leading-tight">
                        {option.label}
                      </span>
                      
                      {/* Wax Seal Detail */}
                      <div className="mt-3 w-8 h-8 rounded-full bg-[#8b2b2b] flex items-center justify-center border-2 border-[#a33c3c] shadow-inner opacity-80 group-hover:opacity-100 transform group-hover:rotate-12 transition-all">
                        <div className="w-5 h-5 border border-c-parchment/30 rounded-full flex items-center justify-center">
                          <Check size={10} className="text-c-parchment" />
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>

                {/* Bottom Row - 2 Buttons (Centered) */}
                <div className="grid grid-cols-2 gap-4 max-w-[66%] mx-auto">
                  {questions[currentStep].options.slice(3, 5).map((option, idx) => (
                    <motion.button
                      key={idx + 3}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.2 + (idx + 3) * 0.1, ease: bouncyEasing }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleOptionSelect(option.score)}
                      className="group relative flex flex-col items-center p-6 rounded-full border-2 border-c-sepia/20 bg-c-parchment-dark hover:bg-c-parchment-mid hover:border-c-sepia/40 transition-all duration-300 shadow-lg"
                    >
                      {/* Golden Glow on Hover */}
                      <div className="absolute inset-0 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" 
                           style={{ boxShadow: "0 0 30px 10px rgba(212, 168, 48, 0.3)" }} />
                      
                      <span className="text-[9px] uppercase tracking-widest text-c-sepia/50 mb-1 font-serif group-hover:text-c-sepia/80 transition-colors">
                        {option.latin}
                      </span>
                      <span className="text-sm font-serif text-c-warm font-bold group-hover:text-c-ink transition-colors text-center leading-tight">
                        {option.label}
                      </span>
                      
                      {/* Wax Seal Detail */}
                      <div className="mt-3 w-8 h-8 rounded-full bg-[#8b2b2b] flex items-center justify-center border-2 border-[#a33c3c] shadow-inner opacity-80 group-hover:opacity-100 transform group-hover:rotate-12 transition-all">
                        <div className="w-5 h-5 border border-c-parchment/30 rounded-full flex items-center justify-center">
                          <Check size={10} className="text-c-parchment" />
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <QuizResults
              rankedResults={rankedResults}
              type={type}
              onRestart={() => {
                setCurrentStep(0);
                setScores({});
                setFinished(false);
                setSelectedResultIndex(0);
              }}
              onClose={onClose}
            />
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}