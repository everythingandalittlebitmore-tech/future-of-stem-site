import { majorFacts, type MajorFacts } from "@/content/major-facts";

/**
 * What each major is like, in our own words. One entry per kind of program, shared by the schools that teach it.
 * Only says things the school pages and the job data in this folder back up: no salaries, rankings or promises.
 */
export interface MajorNotes {
  /** What you'd actually spend your time doing. */
  feel: string;
  /** The thing people tend to find out late. */
  know: string;
  /** Two honest questions to answer before picking it. */
  ask: readonly [string, string];
}

export const majorNotes: Record<string, MajorNotes> = {
  agribusiness: {
    feel: "It’s a business major set on farms and in food companies. You work through prices, markets and budgets, then see how a real farm or food business would use them.",
    know: "Jobs running a farm usually go to people who’ve already worked on one, so get some hands-on time early.",
    ask: ["Do you care how food gets sold, not just how it’s grown?", "Would you like making calls with numbers when the weather can still wreck the plan?"],
  },
  "agricultural-education": {
    feel: "Half of it is learning agriculture and half is learning to teach it. You’ll get out in the field and practice explaining technical things so they make sense.",
    know: "It isn’t only for classroom teachers. Plenty of the work is in community programs.",
    ask: ["Do you like explaining things as much as learning them?", "Can you see yourself teaching, in a school or out in the community?"],
  },
  "agricultural-mechanization-business": {
    feel: "This one is about farm equipment and the business around it. You learn how the machines and systems work, then use projects to make a farm run better.",
    know: "It’s not all engineering and it’s not all business. Look at the required classes to see how they split it.",
    ask: ["Are you into machinery and how a farm actually runs?", "Would you rather fix production problems than go deep on one kind of engineering?"],
  },
  "animal-veterinary-sciences": {
    feel: "You study animal biology in labs and on working farms. Health, nutrition and breeding all come up, so liking animals helps, but it’s a science major first.",
    know: "Becoming a vet takes a separate doctoral degree after this. There are also animal science jobs that don’t need vet school.",
    ask: ["Are you interested in how animals work, not only in being around them?", "Do you want to be a vet, or work with animals some other way?"],
  },
  "food-science-human-nutrition": {
    feel: "You learn what food does in the body and how people decide what to eat. Expect real science classes, plus practice looking at diets and health questions.",
    know: "Food jobs and nutrition jobs need different preparation, so the track you choose matters a lot.",
    ask: ["Would you like using science on something people do three times a day?", "Are you more interested in food or in health?"],
  },
  "packaging-science": {
    feel: "You design packages, then try to break them. There’s a lot of building prototypes and testing whether something survives being shipped.",
    know: "It’s more manufacturing and testing than graphic design. Read the technical requirements first if the art side is what drew you in.",
    ask: ["Do you like building something and then testing it until it fails?", "Would a factory interest you as much as a design studio?"],
  },
  "environmental-natural-resources": {
    feel: "You spend real time outside measuring land, water and wildlife, then turn what you found into a plan for taking care of the place.",
    know: "The jobs are spread across public agencies and conservation groups. Internships do a lot to decide where you end up.",
    ask: ["Would you like making decisions from things you measured outside?", "Are you more interested in protecting land or in researching it?"],
  },
  "forest-resource-management": {
    feel: "You learn to read a forest: what’s growing, what’s struggling and what to do next. It mixes days in the woods with careful records.",
    know: "Employers care whether you can handle field work, in whatever weather shows up.",
    ask: ["Are you happy doing the same measurements outside, over and over?", "Does managing a working forest sound as good as protecting one?"],
  },
  "wildlife-fisheries-biology": {
    feel: "It’s biology that leaves the building. You track animals and habitats, then use field and lab methods to work out why a population is changing.",
    know: "Research jobs often want a graduate degree. Technician and conservation jobs can start sooner if you have field experience.",
    ask: ["Can you be patient outside when the results take months?", "Would you go to grad school for the wildlife job you want?"],
  },
  "plant-environmental-sciences": {
    feel: "You figure out why plants do well or badly in a certain soil or climate. Most of it is looking closely in the field, then testing samples in a lab.",
    know: "It can lead to farming or to environmental work. Pick electives that match the one you want.",
    ask: ["Would you like tracing a sick plant back to what caused it?", "Do you lean toward agriculture or the environment?"],
  },
  horticulture: {
    feel: "It’s plant science you can see. You grow things in greenhouses and fields and learn why one crop or landscape works and another doesn’t.",
    know: "Management jobs often want experience on top of the degree, so a seasonal job or internship helps.",
    ask: ["Do you want a science major where you grow something?", "Would you spend a summer working outside to get experience?"],
  },
  turfgrass: {
    feel: "You study soil and grass for places where people notice every bare patch. A lot of the learning happens on real turf.",
    know: "The work can be seasonal, and time spent running a real site counts for a lot with employers.",
    ask: ["Would you like keeping something alive that people play on?", "Are you fine with early, outdoor, seasonal work?"],
  },
  architecture: {
    feel: "Studio takes over your schedule. You draw and build models, get told what isn’t working, and do it again until it does.",
    know: "The bachelor’s degree doesn’t make you a licensed architect. There’s more school and a license after it, so look at the whole timeline.",
    ask: ["Can you hear “this isn’t working” and want to try again?", "Are you up for more school and a license after college?"],
  },
  "construction-science-management": {
    feel: "You learn how drawings turn into a building. It’s planning, schedules, budgets and safety, mostly done in teams.",
    know: "You’ll probably work on job sites for a while before you run one.",
    ask: ["Does keeping a lot of people on schedule sound fun or exhausting?", "Would you like working on a job site?"],
  },
  "landscape-architecture": {
    feel: "You design outdoor places like parks and campuses in a studio. You draw and model an idea, then change it when the site or the critique says so.",
    know: "It’s its own profession, with its own portfolio and license. It isn’t a lighter version of architecture.",
    ask: ["Do you notice when a park or plaza just works?", "Are you willing to build a portfolio and go for a license?"],
  },
  "automotive-engineering": {
    feel: "You model part of a vehicle, test it, find out what’s wrong and go back to the design. A lot of it is hands-on team projects.",
    know: "It’s built around vehicles. If you’re not sure about that, mechanical engineering covers more ground.",
    ask: ["Are you into how vehicles work, not only how they drive?", "Would you rather specialize now or stay broad?"],
  },
  bioengineering: {
    feel: "You use engineering on problems in the body. One day it’s calculations, the next it’s a lab where living things don’t follow the math.",
    know: "Research and medical jobs often need more school. Some technical jobs don’t, so check the one you want.",
    ask: ["Do you like both biology and math enough to do them together?", "Does the job you want need grad school or med school?"],
  },
  "biosystems-engineering": {
    feel: "You design for farms, food and water, where nature is part of the machine. Expect field measurements, labs and a lot of design work.",
    know: "It reaches into several industries. Your projects and internships are what tell an employer which one you’re for.",
    ask: ["Would you like engineering problems with living things in them?", "Food, farms or water: which one pulls you in?"],
  },
  "chemical-engineering": {
    feel: "It starts with a lot of math and ends with a process that has to run safely at full size. You model a reaction, then see how it holds up in a lab.",
    know: "It’s less mixing chemicals at a bench than people expect. Think factories and process design.",
    ask: ["Do you like using math to figure out how something runs?", "Would designing a whole process interest you more than lab chemistry?"],
  },
  "civil-engineering": {
    feel: "You learn why roads, bridges and water systems stay up, then design your own. The calculations connect to things you drove over this morning.",
    know: "Later on, many civil engineers get a professional license. It’s worth knowing the steps early.",
    ask: ["Would you be proud of a project that takes years to build?", "Do you like physics when it’s about something you can stand on?"],
  },
  "computer-engineering": {
    feel: "You go back and forth between circuits and code. You’ll wire something up in a lab, then write the software that makes it do something.",
    know: "If you only like the coding part, look at computer science. Here the hardware isn’t optional.",
    ask: ["Are you as curious about the chip as the app?", "Would you like building the whole device, not just the software?"],
  },
  "computer-information-systems": {
    feel: "You figure out what a company needs from its technology, then help build it. There’s programming, but also a lot of talking to the people who’ll use it.",
    know: "Running projects usually comes after a few years of work, not right at graduation.",
    ask: ["Do you like tech and working with people about equally?", "Would you rather build the system or decide what it should do?"],
  },
  "computer-science": {
    feel: "You take a messy problem and turn it into exact steps a computer can follow. Coding is the part you see, but a lot of it is logic, math and hunting for bugs.",
    know: "Things you’ve built and internships help a lot when you look for that first job, so start making things early.",
    ask: ["Do you like chasing a bug until you find it?", "Would you code something for fun, just to see if it works?"],
  },
  "electrical-engineering": {
    feel: "You work with things you can’t see, like current and signals. Labs show you what they’re doing, and projects make you get them to behave.",
    know: "It covers a lot, from power grids to tiny controllers. Your electives decide which way you go.",
    ask: ["Are you okay with problems you can’t see or touch?", "Power, controls, signals: does one of those sound like you?"],
  },
  "environmental-engineering": {
    feel: "You design ways to clean water and cut pollution. Field samples and lab results tell you what the design has to handle.",
    know: "It’s not the same as environmental science. There’s more design and math, and some people go on to get an engineering license.",
    ask: ["Do you want to design the fix, not only study the problem?", "Are you okay with rules and permits being part of the job?"],
  },
  geology: {
    feel: "Some of the best days are outside looking at rock. Then you bring it back to maps and the lab and work out what happened there.",
    know: "Field jobs can mean travel and rough ground. Some specialist and research jobs want a graduate degree.",
    ask: ["Do you want field trips to count as class?", "Would you like a job that moves you around?"],
  },
  "industrial-engineering": {
    feel: "You find out why something is slow, wasteful or unreliable, and fix it. It’s data and models first, then a team project to make the change.",
    know: "It’s about systems, not one product, so you’ll work with numbers and with the people inside the process.",
    ask: ["Do slow lines and bad layouts bother you?", "Do you like data and people about equally?"],
  },
  "materials-science-engineering": {
    feel: "You look at what something is made of, up close, to explain why it bends, breaks or lasts. There’s a lot of lab testing and microscope time.",
    know: "It can lead to manufacturing or to research. The research side often means more school.",
    ask: ["Do you wonder why some things break and others don’t?", "Would you rather be near a lab or a factory?"],
  },
  "mechanical-engineering": {
    feel: "You use math to predict how something will move or heat up, build it, and find out where you were wrong. Then you build it again.",
    know: "It’s broad on purpose. Your electives and projects are what point you somewhere.",
    ask: ["Do you like taking things apart and getting them working again?", "Is there a project you’d want to build in your first year?"],
  },
  biochemistry: {
    feel: "You study the chemistry going on inside cells. The labs are a big part of it, and they reward people who measure carefully.",
    know: "Medicine and research both take more school after this. Lab jobs can start with the bachelor’s while you decide.",
    ask: ["Did you like chemistry and biology about the same?", "Are you planning on more school after college?"],
  },
  "biological-sciences": {
    feel: "You study living things from molecules up to whole ecosystems. It’s less memorizing than you’d think and more asking a question you can test.",
    know: "Biology keeps a lot of doors open, so research or an internship helps you pick one.",
    ask: ["Do you like finding out why, not just what?", "Do you want med school, research, fieldwork or something else?"],
  },
  chemistry: {
    feel: "You spend a lot of time in the lab measuring what happened and working out what the molecules did. Being careful pays off.",
    know: "A bachelor’s can get you into lab and quality testing jobs. Leading research usually takes a graduate degree.",
    ask: ["Do you like getting a measurement exactly right?", "Would you rather run tests or design the research?"],
  },
  "data-science": {
    feel: "Most of the work is cleaning up messy data before you can do anything clever with it. Then it’s code, statistics and explaining what the numbers don’t prove.",
    know: "The job title shows up in every industry. A project with real, messy data shows people what you can do.",
    ask: ["Do you like finding the mistake in a chart?", "Is there a topic you’d want to dig through data about?"],
  },
  genetics: {
    feel: "You study how traits get passed on and what genes do. It’s lab experiments plus data, and the results don’t always match what you expected.",
    know: "Research jobs usually mean graduate school. Lab jobs can start with a bachelor’s.",
    ask: ["Are you okay when an experiment proves you wrong?", "Would you do grad school if the job needed it?"],
  },
  "mathematical-sciences": {
    feel: "You stop plugging numbers into formulas and start asking why they work. Some problems take days, and that’s normal.",
    know: "Many mathematician and statistician jobs want a graduate degree. Actuaries take professional exams instead.",
    ask: ["Do you like a problem more when it doesn’t give in right away?", "Would you rather do exams for a profession or go to grad school?"],
  },
  microbiology: {
    feel: "You grow and study things too small to see. Lab technique matters, because one slip means starting over.",
    know: "Medicine and research usually take more school. Testing and quality labs can hire with a bachelor’s.",
    ask: ["Are you patient enough to repeat a test until it’s right?", "Are you more interested in disease or the environment?"],
  },
  physics: {
    feel: "You use math to describe things that don’t behave the way you’d guess, then test it in a lab or with code.",
    know: "It doesn’t lead to one obvious job. Research usually means grad school, and technical jobs can start sooner.",
    ask: ["Do you enjoy it when the answer goes against common sense?", "Do you like math enough to use it every day?"],
  },
  "health-science": {
    feel: "You look at health for a whole town or country instead of one patient. You work on case studies and community projects, then check whether they helped.",
    know: "Management jobs usually want experience, and epidemiology usually wants a graduate degree.",
    ask: ["Do you want to help a lot of people at once instead of one at a time?", "Would you be happy in healthcare without treating patients?"],
  },
  nursing: {
    feel: "You take science classes, practice on simulators, then work with real patients while someone supervises. Things change fast, and you have to say what you’re seeing.",
    know: "You can become a registered nurse with this degree and a license. Being a nurse practitioner takes a graduate degree.",
    ask: ["Can you stay calm when something changes quickly?", "Do you like talking to people on a bad day?"],
  },
  "actuarial-studies": {
    feel: "You put a number on risk. It’s probability, finance and a lot of problem sets, with projects where you build the model yourself.",
    know: "Actuaries take a series of professional exams, and you’ll start getting ready for them in college.",
    ask: ["Do you like probability more than most of your friends do?", "Could you study for big exams alongside your classes?"],
  },
  "applied-artificial-intelligence-and-data-science": {
    feel: "You write programs that learn from data, then test whether they’re any good. There’s a lot of math under it, and a lot of team projects.",
    know: "A big part of it is checking a model for mistakes and for harm, not only building one.",
    ask: ["Do you want to know how AI works, not just use it?", "Are you okay with a lot of math and code?"],
  },
  "applied-biomedical-sciences": {
    feel: "You learn to run the lab tests hospitals rely on. It’s hands-on: samples, instruments and following a procedure exactly.",
    know: "Some lab jobs need a certification or a license on top of the degree. Check the rules where you want to work.",
    ask: ["Do you want to help patients without being in the room?", "Are you careful enough to follow every step, every time?"],
  },
  "applied-mathematics-and-statistics": {
    feel: "It’s math pointed at a real question. You design a study, write some code, and explain what the numbers do and don’t show.",
    know: "Many statistician and mathematician jobs want a graduate degree, so look at the ones you’d actually apply for.",
    ask: ["Do you like using math on real questions more than proving theorems?", "Can you explain a graph to someone who hates math?"],
  },
  "climate-change-and-sustainability": {
    feel: "You study how the climate is changing and what people can do about it. Expect fieldwork, data and projects with students from other majors.",
    know: "It mixes science with decisions about policy and planning. Check how much of each the requirements ask for.",
    ask: ["Do you want to work on climate more than on one science?", "Would you like fieldwork, data or planning best?"],
  },
  "exercise-science": {
    feel: "You learn how the body moves and what training does to it, with labs where you test fitness on real people.",
    know: "Physical therapy takes a doctoral degree after this. Coaching and fitness jobs don’t.",
    ask: ["Do you want to know why training works?", "Are you thinking about physical therapy after college?"],
  },
  "meteorology-and-atmospheric-science": {
    feel: "You make forecasts, then find out whether you were right. Behind it is a lot of physics, math and computer models.",
    know: "There’s more math than most people expect from watching the weather.",
    ask: ["Do you check the radar for fun?", "Are you okay with physics and calculus?"],
  },
  "environmental-science": {
    feel: "You collect samples outside, test them in the lab and work out what’s happening to a place. It pulls in biology, chemistry and data.",
    know: "If you want to design the fix instead of studying the problem, compare it with environmental engineering.",
    ask: ["Do you like more than one science?", "Would you rather measure a problem or design the fix?"],
  },
  "engineering-physics": {
    feel: "You learn why things work, like a physicist, and then use it, like an engineer. It’s labs, code and a lot of math.",
    know: "It’s less tied to one job than other engineering degrees, so projects help show what you can do.",
    ask: ["Do you want the theory and the building?", "Are you okay choosing your own direction?"],
  },
  "pharmaceutical-sciences": {
    feel: "You learn how a drug goes from an idea to something safe to take. It’s chemistry, lab work and a lot of testing.",
    know: "This isn’t the degree that makes you a pharmacist. That takes a doctoral degree and a license.",
    ask: ["Would you rather make medicine than hand it out?", "Did you like chemistry lab?"],
  },
  "plastics-engineering": {
    feel: "You learn how plastics are made, shaped and tested, with a lot of time in the lab working with real materials.",
    know: "It’s a focused major. If you’d rather keep your options wide, compare it with mechanical or chemical engineering.",
    ask: ["Do you wonder how everyday things get made?", "Would you like working close to manufacturing?"],
  },
  "nutritional-science": {
    feel: "You learn what food does in the body, down to the chemistry, then practice looking at real diets and health questions.",
    know: "Becoming a dietitian takes extra steps after this, often a graduate degree and a credential.",
    ask: ["Are you as interested in the chemistry as the food?", "Do you want to be a dietitian or do something else with it?"],
  },
  "public-health": {
    feel: "You look at health for a whole community: what’s making people sick, who’s missing out and what might help. Then you work on projects to try it.",
    know: "Epidemiology and a lot of leadership jobs want a graduate degree or experience.",
    ask: ["Do you want to stop people getting sick in the first place?", "Would you be happy in healthcare without treating patients?"],
  },
  "quantitative-economics": {
    feel: "You use math and data to work out why people, companies and governments do what they do. Then you have to write it up so it makes sense.",
    know: "There’s more statistics and modeling than in a typical economics major.",
    ask: ["Do you like arguing a point with numbers?", "Are you as happy writing as doing math?"],
  },
};

/** Programs with a different name at each school that are the same major. */
const sameAs: Record<string, string> = { biology: "biological-sciences", "biomedical-engineering": "bioengineering", mathematics: "mathematical-sciences" };

/** The name a program goes by in major-notes.ts and major-facts.ts. */
export const programFor = (id: string) => sameAs[id] ?? id;

export function notesFor(id: string): MajorNotes & MajorFacts {
  const program = programFor(id);
  const notes = majorNotes[program];
  const facts = majorFacts[program];
  if (!notes || !facts) throw new Error(`No notes for ${id}`);
  return { ...notes, ...facts };
}
