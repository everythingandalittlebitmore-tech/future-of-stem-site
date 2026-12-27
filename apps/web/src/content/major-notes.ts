import { majorFacts, type MajorFacts } from "@/content/major-facts";

/**
 * Our advice about each major, shown under “Before you choose” with a line saying it’s advice. One entry per kind
 * of program, shared by the schools that teach it. No salaries, rankings or promises.
 */
export interface MajorNotes {
  /** The thing people tend to find out late. */
  know: string;
  /** Two honest questions to answer before picking it. */
  ask: readonly [string, string];
}

export const majorNotes: Record<string, MajorNotes> = {
  agribusiness: {
    know: "Jobs running a farm usually go to people who’ve already worked on one, so get some hands-on time early.",
    ask: ["Do you care how food gets sold, not just how it’s grown?", "Could you make a plan with numbers, knowing the weather might wreck it?"],
  },
  "agricultural-education": {
    know: "Teaching in a public school takes a state license. There’s also plenty of work in community programs.",
    ask: ["Do you like explaining things as much as learning them?", "Can you see yourself teaching, in a school or out in the community?"],
  },
  "agricultural-mechanization-business": {
    know: "It’s part engineering and part business. Look at the required classes to see how they split it.",
    ask: ["Are you into machinery and how a farm actually runs?", "Would you rather fix production problems than go deep on one kind of engineering?"],
  },
  "animal-veterinary-sciences": {
    know: "Becoming a vet takes a separate doctoral degree after this. There are also animal science jobs that don’t need vet school.",
    ask: ["Are you interested in how animals work, not only in being around them?", "Do you want to be a vet, or work with animals some other way?"],
  },
  "food-science-human-nutrition": {
    know: "Food jobs and nutrition jobs need different classes, so your track matters. Registered dietitians also need a graduate degree.",
    ask: ["Would you like using science on something people do three times a day?", "Are you more interested in food or in health?"],
  },
  "packaging-science": {
    know: "It’s more manufacturing and testing than graphic design. Read the technical requirements first if the art side is what drew you in.",
    ask: ["Do you like building something and then testing it until it fails?", "Would a factory interest you as much as a design studio?"],
  },
  "environmental-natural-resources": {
    know: "The jobs are spread across public agencies and conservation groups. Internships do a lot to decide where you end up.",
    ask: ["Would you like making decisions from things you measured outside?", "Are you more interested in protecting land or in researching it?"],
  },
  "forest-resource-management": {
    know: "Employers care whether you can handle field work, in whatever weather shows up.",
    ask: ["Are you happy doing the same measurements outside, over and over?", "Does managing a working forest sound as good as protecting one?"],
  },
  "wildlife-fisheries-biology": {
    know: "Research jobs often want a graduate degree. Technician and conservation jobs can start sooner if you have field experience.",
    ask: ["Can you be patient outside when the results take months?", "Would you go to grad school for the wildlife job you want?"],
  },
  "plant-environmental-sciences": {
    know: "It can lead to farming or to environmental work. Pick electives that match the one you want.",
    ask: ["Would you like tracing a sick plant back to what caused it?", "Do you lean toward agriculture or the environment?"],
  },
  horticulture: {
    know: "Management jobs often want experience on top of the degree, so a seasonal job or internship helps.",
    ask: ["Do you want a science major where you grow something?", "Would you spend a summer working outside to get experience?"],
  },
  turfgrass: {
    know: "The work can be seasonal, and time spent running a real site counts for a lot with employers.",
    ask: ["Would you like keeping something alive that people play on?", "Are you fine with early, outdoor, seasonal work?"],
  },
  architecture: {
    know: "The bachelor’s degree doesn’t make you a licensed architect. There’s more school and a license after it, so look at the whole timeline.",
    ask: ["Can you hear “this isn’t working” and want to try again?", "Are you up for more school and a license after college?"],
  },
  "construction-science-management": {
    know: "You’ll probably work on job sites for a while before you run one.",
    ask: ["Does keeping a lot of people on schedule sound fun or exhausting?", "Would you like working on a job site?"],
  },
  "landscape-architecture": {
    know: "This is a separate job from architecture, with its own portfolio and license.",
    ask: ["Do you notice when a park or plaza just works?", "Are you willing to build a portfolio and go for a license?"],
  },
  "automotive-engineering": {
    know: "It’s built around vehicles. If you’re not sure about that, mechanical engineering covers more ground.",
    ask: ["Are you into how vehicles work, not only how they drive?", "Would you rather specialize now or stay broad?"],
  },
  bioengineering: {
    know: "Research and medical jobs often need more school. Some technical jobs don’t, so check the one you want.",
    ask: ["Do you like both biology and math enough to do them together?", "Does the job you want need grad school or med school?"],
  },
  "biosystems-engineering": {
    know: "It reaches into several industries. Your projects and internships are what tell an employer which one you’re for.",
    ask: ["Would you like engineering problems with living things in them?", "Food, farms or water: which one pulls you in?"],
  },
  "chemical-engineering": {
    know: "It’s less mixing chemicals at a bench than people expect. Think factories and process design.",
    ask: ["Do you like using math to figure out how something runs?", "Would designing a whole process interest you more than lab chemistry?"],
  },
  "civil-engineering": {
    know: "Later on, many civil engineers get a professional license. It’s worth knowing the steps early.",
    ask: ["Would you be proud of a project that takes years to build?", "Do you like physics when it’s about something you can stand on?"],
  },
  "computer-engineering": {
    know: "If you only like the coding part, look at computer science. Here the hardware isn’t optional.",
    ask: ["Are you as curious about the chip as the app?", "Would you like building the whole device, not just the software?"],
  },
  "computer-information-systems": {
    know: "Running projects usually comes after a few years of work, not right at graduation.",
    ask: ["Do you like tech and working with people about equally?", "Would you rather build the system or decide what it should do?"],
  },
  "computer-science": {
    know: "Things you’ve built and internships help a lot when you look for that first job, so start making things early.",
    ask: ["Do you like chasing a bug until you find it?", "Would you code something for fun, just to see if it works?"],
  },
  "electrical-engineering": {
    know: "It covers a lot, from power grids to tiny controllers. Your electives decide which way you go.",
    ask: ["Are you okay with problems you can’t see or touch?", "Power, controls, signals: does one of those sound like you?"],
  },
  "environmental-engineering": {
    know: "There’s more design and math here than in environmental science. Some people go on to get an engineering license.",
    ask: ["Do you want to design the fix, not only study the problem?", "Are you okay with rules and permits being part of the job?"],
  },
  geology: {
    know: "Field jobs can mean travel and rough ground. Some specialist and research jobs want a graduate degree.",
    ask: ["Do you want field trips to count as class?", "Would you like a job that moves you around?"],
  },
  "industrial-engineering": {
    know: "You work on whole systems, so expect a lot of numbers and a lot of talking to the people inside the process.",
    ask: ["Do slow lines and bad layouts bother you?", "Do you like data and people about equally?"],
  },
  "materials-science-engineering": {
    know: "It can lead to manufacturing or to research. The research side often means more school.",
    ask: ["Do you wonder why some things break and others don’t?", "Would you rather be near a lab or a factory?"],
  },
  "mechanical-engineering": {
    know: "It’s broad on purpose. Your electives and projects are what point you somewhere.",
    ask: ["Do you like taking things apart and getting them working again?", "Is there a project you’d want to build in your first year?"],
  },
  biochemistry: {
    know: "Medicine and research both take more school after this. Lab jobs can start with the bachelor’s while you decide.",
    ask: ["Did you like chemistry and biology about the same?", "Are you planning on more school after college?"],
  },
  "biological-sciences": {
    know: "Biology keeps a lot of doors open, so research or an internship helps you pick one.",
    ask: ["Do you like finding out why, not just what?", "Do you want med school, research, fieldwork or something else?"],
  },
  chemistry: {
    know: "A bachelor’s can get you into lab and quality testing jobs. Leading research usually takes a graduate degree.",
    ask: ["Do you like getting a measurement exactly right?", "Would you rather run tests or design the research?"],
  },
  "data-science": {
    know: "The job title shows up in every industry. A project with real, messy data shows people what you can do.",
    ask: ["Do you like finding the mistake in a chart?", "Is there a topic you’d want to dig through data about?"],
  },
  genetics: {
    know: "Research jobs usually mean graduate school. Lab jobs can start with a bachelor’s.",
    ask: ["Are you okay when an experiment proves you wrong?", "Would you do grad school if the job needed it?"],
  },
  "mathematical-sciences": {
    know: "Many mathematician and statistician jobs want a graduate degree. Actuaries take professional exams instead.",
    ask: ["Do you like a problem more when it doesn’t give in right away?", "Would you rather do exams for a profession or go to grad school?"],
  },
  microbiology: {
    know: "Medicine and research usually take more school. Testing and quality labs can hire with a bachelor’s.",
    ask: ["Are you patient enough to repeat a test until it’s right?", "Are you more interested in disease or the environment?"],
  },
  physics: {
    know: "It doesn’t lead to one obvious job. Research usually means grad school, and technical jobs can start sooner.",
    ask: ["Do you enjoy it when the answer goes against common sense?", "Do you like math enough to use it every day?"],
  },
  "health-science": {
    know: "Treating patients usually takes another degree after this one, like physical therapy or nursing.",
    ask: ["Do you want to help a lot of people at once instead of one at a time?", "Do you want to treat patients, or do the work behind the scenes?"],
  },
  nursing: {
    know: "You can become a registered nurse with this degree and a license. Being a nurse practitioner takes a graduate degree.",
    ask: ["Can you stay calm when something changes quickly?", "Do you like talking to people on a bad day?"],
  },
  "actuarial-studies": {
    know: "Actuaries take a series of professional exams, and you’ll start getting ready for them in college.",
    ask: ["Do you like probability more than most of your friends do?", "Could you study for big exams alongside your classes?"],
  },
  "applied-artificial-intelligence-and-data-science": {
    know: "A big part of it is checking a model for mistakes and for harm after you build it.",
    ask: ["Do you want to know how AI works, not just use it?", "Are you okay with a lot of math and code?"],
  },
  "applied-biomedical-sciences": {
    know: "Some lab jobs need a certification or a license on top of the degree. Check the rules where you want to work.",
    ask: ["Do you want to help patients without being in the room?", "Are you careful enough to follow every step, every time?"],
  },
  "applied-mathematics-and-statistics": {
    know: "Many statistician and mathematician jobs want a graduate degree, so look at the ones you’d actually apply for.",
    ask: ["Do you like using math on real questions more than proving theorems?", "Can you explain a graph to someone who hates math?"],
  },
  "climate-change-and-sustainability": {
    know: "It mixes science with decisions about policy and planning. Check how much of each the requirements ask for.",
    ask: ["Do you want to work on climate more than on one science?", "Would you like fieldwork, data or planning best?"],
  },
  "exercise-science": {
    know: "Physical therapy takes a doctoral degree after this. Coaching and fitness jobs don’t.",
    ask: ["Do you want to know why training works?", "Are you thinking about physical therapy after college?"],
  },
  "meteorology-and-atmospheric-science": {
    know: "There’s more math than most people expect from watching the weather.",
    ask: ["Do you check the radar for fun?", "Are you okay with physics and calculus?"],
  },
  "environmental-science": {
    know: "If you want to design the fix instead of studying the problem, compare it with environmental engineering.",
    ask: ["Do you like more than one science?", "Would you rather measure a problem or design the fix?"],
  },
  "engineering-physics": {
    know: "It’s less tied to one job than other engineering degrees, so projects help show what you can do.",
    ask: ["Do you want the theory and the building?", "Are you okay choosing your own direction?"],
  },
  "pharmaceutical-sciences": {
    know: "This isn’t the degree that makes you a pharmacist. That takes a doctoral degree and a license.",
    ask: ["Would you rather make medicine than hand it out?", "Did you like chemistry lab?"],
  },
  "plastics-engineering": {
    know: "It’s a focused major. If you’d rather keep your options wide, compare it with mechanical or chemical engineering.",
    ask: ["Do you wonder how everyday things get made?", "Would you like working close to manufacturing?"],
  },
  "nutritional-science": {
    know: "To become a registered dietitian, you need a graduate degree, training and an exam after this.",
    ask: ["Are you as interested in the chemistry as the food?", "Do you want to be a dietitian or do something else with it?"],
  },
  "public-health": {
    know: "Epidemiology and a lot of leadership jobs want a graduate degree or experience.",
    ask: ["Do you want to stop people getting sick in the first place?", "Would you rather help a whole town than one patient at a time?"],
  },
  "quantitative-economics": {
    know: "There’s more statistics and modeling than in a typical economics major.",
    ask: ["Do you like arguing a point with numbers?", "Are you as happy writing as doing math?"],
  },
  biotechnology: {
    know: "Lab skills count for a lot, so try to get a lab job or an internship early.",
    ask: ["Do you like careful lab work?", "Would you rather make something with biology than memorize it?"],
  },
  "data-science-and-biotechnology-research-and-development": {
    know: "It mixes coding with biology. Check how much of each the courses ask for.",
    ask: ["Do you like both code and biology?", "Would you be happy at a computer more than at a lab bench?"],
  },
  "dental-hygiene": {
    know: "You need a license to work as a dental hygienist.",
    ask: ["Are you comfortable working in someone’s mouth all day?", "Do you like talking with people while you work?"],
  },
  "diagnostic-medical-sonography": {
    know: "You choose a track, either general ultrasound or the heart. Most employers want you certified.",
    ask: ["Can you stay calm when a patient is worried?", "Do you like working with equipment and people at the same time?"],
  },
  "health-analytics-and-applied-ai": {
    know: "Most of this work happens with data, away from patients.",
    ask: ["Would you like finding patterns in hospital data?", "Are you okay with a lot of statistics?"],
  },
  "health-psychology": {
    know: "Working as a psychologist takes graduate school after this.",
    ask: ["Are you curious about why people do things that hurt their health?", "Would you stay in school after your bachelor’s degree?"],
  },
  "healthcare-management-and-technology": {
    know: "The top jobs in a hospital go to people with experience, so look for internships.",
    ask: ["Do you like organizing people and plans?", "Would you rather run a clinic than treat its patients?"],
  },
  "magnetic-resonance-imaging": {
    know: "The scanner is loud and tight, so a lot of the job is keeping people calm. Most employers want you certified.",
    ask: ["Are you patient with nervous people?", "Do you like anatomy and physics?"],
  },
  "medical-and-molecular-biology": {
    know: "Medical school and research jobs both ask for more than this degree. Look up what each one needs.",
    ask: ["Do you like the smallest parts of biology best?", "Are you thinking about medical school or research?"],
  },
  "nuclear-medicine-technology": {
    know: "You handle radioactive medicine, so the safety rules are strict. Some states want a license, and most people get certified.",
    ask: ["Can you follow strict steps when you’re tired?", "Would you like a health job most people haven’t heard of?"],
  },
  "pharmaceutical-business": {
    know: "This is a business degree about medicine. It won’t make you a pharmacist.",
    ask: ["Do you like business as much as science?", "Would you rather sell or manage than work in a lab?"],
  },
  "pharmacology-and-toxicology": {
    know: "The courses include handling lab animals, so find out what that means before you choose.",
    ask: ["Do you wonder how a medicine works, and when it turns harmful?", "Are you okay with research that uses animals?"],
  },
  pharmacy: {
    know: "It takes six years, and you need a license to work as a pharmacist.",
    ask: ["Are you sure enough about pharmacy to sign up for six years?", "Do you like chemistry and helping people in person?"],
  },
  "premedical-health-studies": {
    know: "Medical schools don’t ask for one certain major, so compare this with biology and chemistry.",
    ask: ["What would you do with this degree if you changed your mind about medical school?", "Do you like biology and chemistry enough to take a lot of both?"],
  },
  "radiation-therapy": {
    know: "You treat people with cancer, often the same person every day for weeks. Most states want a license for this job.",
    ask: ["Could you be steady and kind with very sick people?", "Are you good at being exact?"],
  },
  radiography: {
    know: "Most states want a license or certification before you can work. Some people add other scans, like CT, later.",
    ask: ["Would you like being on your feet and moving patients?", "Do you like learning bones and anatomy?"],
  },
  "aerospace-engineering-sciences": {
    know: "Some aerospace jobs are only open to U.S. citizens, because of security rules.",
    ask: ["Do you like math enough to use it every week?", "Are planes and rockets still interesting when they’re on paper?"],
  },
  "applied-mathematics": {
    know: "You also choose a field to use the math in, like aerospace.",
    ask: ["Do you like math best when it solves something?", "What would you want to use it on?"],
  },
  "architectural-engineering": {
    know: "If you want to design how a building looks, compare this with architecture.",
    ask: ["Do you wonder how buildings stay up, warm and lit?", "Would you pick engineering classes over a design studio?"],
  },
  "astrophysical-and-planetary-sciences": {
    know: "Working as an astronomer usually takes a PhD. The physics and coding help in other jobs too.",
    ask: ["Do you like physics, as well as looking at the sky?", "Are you okay writing code to study space?"],
  },
  "atmospheric-and-oceanic-sciences": {
    know: "It covers the ocean as well as the weather, with plenty of science and math.",
    ask: ["Do you follow storms for fun?", "Would you like building computer models of the weather?"],
  },
  "biological-engineering": {
    know: "Biomedical engineering is close to this, so look at both.",
    ask: ["Do you want to use living cells to make things?", "Do you like chemistry and biology about the same?"],
  },
  "creative-technology-and-design": {
    know: "Finished projects help you get hired, so keep a portfolio from the start.",
    ask: ["Do you like making things people can play with or use?", "Are you as happy designing as coding?"],
  },
  "earth-science": {
    know: "Some jobs are long days outside and some are all at a computer, so try both.",
    ask: ["Do you like being outside in all kinds of weather?", "Do you wonder how mountains and rivers got there?"],
  },
  "ecology-and-evolutionary-biology": {
    know: "Field jobs can be seasonal at first, so look for summer research early.",
    ask: ["Would you spend a summer counting plants or animals?", "Are you more into whole animals than cells?"],
  },
  "electrical-and-computer-engineering": {
    know: "Boulder also has a separate electrical engineering degree, so compare the two.",
    ask: ["Do you want to work on the circuits and the code?", "Do you like finding out why something won’t turn on?"],
  },
  "environmental-studies": {
    know: "If you want more lab science, compare it with earth science or ecology.",
    ask: ["Do you care about the laws as much as the science?", "Would you like working with a town on its environmental problems?"],
  },
  geography: {
    know: "Map software is one of the most useful things you can learn here.",
    ask: ["Do you stare at maps longer than other people?", "Are you curious about both land and people?"],
  },
  "information-science": {
    know: "It’s close to computer science, with more about people and design.",
    ask: ["Do you care how people use an app, beyond how it’s coded?", "Do you like working with data and with people?"],
  },
  "integrated-business-and-engineering": {
    know: "You take engineering classes and business classes, so it’s a full load.",
    ask: ["Would you like to start a company that builds something?", "Do you like finance and physics?"],
  },
  "integrated-design-engineering": {
    know: "You choose one kind of engineering to focus on, plus a second area.",
    ask: ["Do you want engineering plus something else you love?", "Do you learn best by building things with a team?"],
  },
  "integrative-physiology": {
    know: "Many health careers need more school after this, so check what yours asks for.",
    ask: ["Do you want to know how the whole body works together?", "Which health job are you picturing?"],
  },
  "molecular-cellular-and-developmental-biology": {
    know: "It focuses on cells and genes. For animals and nature, compare ecology.",
    ask: ["Do you like what happens inside a cell?", "Could you repeat an experiment many times to get it right?"],
  },
  neuroscience: {
    know: "Expect a lot of biology and chemistry along with the brain.",
    ask: ["Do you want to know how a brain makes a thought?", "Would you like working in a research lab?"],
  },
  "statistics-and-data-science": {
    know: "There’s a B.A. and a B.S. with different requirements, so read both.",
    ask: ["Do you like settling arguments with evidence?", "Would you enjoy cleaning up messy data?"],
  },
};

/** Programs with a different name at each school that are the same major. */
const sameAs: Record<string, string> = { biology: "biological-sciences", "biomedical-engineering": "bioengineering", mathematics: "mathematical-sciences", "health-sciences": "health-science" };

/** The name a program goes by in major-notes.ts and major-facts.ts. */
export const programFor = (id: string) => sameAs[id] ?? id;

export function notesFor(id: string): MajorNotes & MajorFacts {
  const program = programFor(id);
  const notes = majorNotes[program];
  const facts = majorFacts[program];
  if (!notes || !facts) throw new Error(`No notes for ${id}`);
  return { ...notes, ...facts };
}
