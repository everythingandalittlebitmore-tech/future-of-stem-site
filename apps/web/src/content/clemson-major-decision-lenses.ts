export interface ClemsonMajorDecisionLens {
  studyExperience: string;
  oneThingToKnow: string;
  questions: readonly [string, string];
}

export const clemsonMajorDecisionLenses = {
  agribusiness: {
    studyExperience: "Expect business problems with an agricultural setting rather than a traditional lab-science schedule. You’ll work through market decisions and financial questions, then connect them to how farms and food businesses actually operate.",
    oneThingToKnow: "The degree can lead toward analysis or management, but farm leadership roles often value hands-on industry experience alongside the coursework.",
    questions: [
      "Do agricultural markets interest you as much as the products themselves?",
      "Would you enjoy making decisions with both numbers and real operating constraints?",
    ],
  },
  "agricultural-education": {
    studyExperience: "The coursework moves between agricultural science and the practice of helping other people learn it. Expect field experience and supervised work that asks you to explain technical ideas clearly.",
    oneThingToKnow: "This path is broader than classroom teaching. Community education and agricultural programs can matter just as much in practice.",
    questions: [
      "Do you like explaining technical ideas as much as learning them?",
      "Would teaching or community-based agricultural work feel meaningful to you?",
    ],
  },
  "agricultural-mechanization-business": {
    studyExperience: "This major sits where equipment and farm operations meet. You’ll study how agricultural systems work, then use practical projects to make decisions about efficiency and the business behind production.",
    oneThingToKnow: "The work is not purely engineering or purely business, so look closely at the required courses before assuming which side dominates.",
    questions: [
      "Do machinery and farm operations hold your attention at the same time?",
      "Would you rather solve production problems than specialize in one engineering discipline?",
    ],
  },
  "animal-veterinary-sciences": {
    studyExperience: "You’ll spend time on animal biology in labs and farm-based settings. The work connects health with nutrition and breeding, so comfort around animals is only one part of the experience.",
    oneThingToKnow: "Veterinary school is a separate doctoral path. This bachelor’s degree also supports animal science roles that don’t require becoming a veterinarian.",
    questions: [
      "Are you interested in animal science beyond simply enjoying animals?",
      "Does your preferred career require veterinary school or another credential?",
    ],
  },
  "food-science-human-nutrition": {
    studyExperience: "This program looks at how food affects the body and how nutrition decisions play out in real life. Expect science coursework alongside applied work with dietary evidence and health questions.",
    oneThingToKnow: "Food-focused and nutrition-focused careers can require different preparation, so the Clemson option you choose matters more than the shared major title suggests.",
    questions: [
      "Would you enjoy applying science to everyday choices about food and health?",
      "Which Clemson option best matches the work you hope to do?",
    ],
  },
  "packaging-science": {
    studyExperience: "You’ll test how packages protect products and move through real supply chains. The work is hands-on and design-minded, with prototypes and lab testing carrying as much weight as the final appearance.",
    oneThingToKnow: "Packaging reaches into manufacturing and sustainability as well as design. Students who only want graphic work should read the technical requirements closely.",
    questions: [
      "Do you like testing physical designs against practical constraints?",
      "Would manufacturing work interest you as much as visual design?",
    ],
  },
  "environmental-natural-resources": {
    studyExperience: "This is a field-facing major for students who want to understand land and ecosystems through direct observation. Expect outdoor measurements and planning work that turns environmental evidence into management choices.",
    oneThingToKnow: "The related careers span public agencies and conservation work, so internships and field experience can shape the direction more than one job title.",
    questions: [
      "Would you enjoy making decisions from evidence collected outdoors?",
      "Do you want conservation work or a more research-focused path?",
    ],
  },
  "forest-resource-management": {
    studyExperience: "You’ll learn to read a forest as both an ecosystem and a managed resource. Field measurements become plans for restoration and use, so the work mixes outdoor judgment with careful documentation.",
    oneThingToKnow: "Many forestry roles value practical field competence. Being comfortable outside in changing conditions is a real part of the professional path.",
    questions: [
      "Are you comfortable learning through repeated field observation?",
      "Would managing working forests interest you as much as conservation?",
    ],
  },
  "wildlife-fisheries-biology": {
    studyExperience: "Expect biology that leaves the lecture hall. You’ll collect evidence about animals and habitats, then use field and laboratory methods to understand how populations respond to environmental change.",
    oneThingToKnow: "Research-heavy wildlife careers often reward graduate study, while technician and conservation roles may offer earlier entry through field experience.",
    questions: [
      "Do you enjoy patient fieldwork when results are not immediate?",
      "Would your target wildlife career benefit from graduate study?",
    ],
  },
  "plant-environmental-sciences": {
    studyExperience: "You’ll investigate how plants respond to soil and environmental conditions. Much of the learning comes from field observations and lab analysis, then using the results to make better production or conservation decisions.",
    oneThingToKnow: "The degree can point toward agriculture or environmental work. Choosing electives carefully will help make that broad foundation feel intentional.",
    questions: [
      "Would you enjoy tracing plant problems back to environmental conditions?",
      "Do you see yourself closer to agriculture or environmental analysis?",
    ],
  },
  horticulture: {
    studyExperience: "This is applied plant science with visible results. You’ll work with growing systems and plant health, then use field or greenhouse observations to understand why a crop or landscape succeeds.",
    oneThingToKnow: "Some related management roles expect experience beyond the degree, so internships or seasonal work can matter early in this field.",
    questions: [
      "Do you want plant science that produces visible practical results?",
      "Are you willing to build experience through seasonal or field work?",
    ],
  },
  turfgrass: {
    studyExperience: "You’ll study living plant systems in places where performance is closely watched. Expect field-based work with soils and plant health, plus practical decisions about maintaining turf under real conditions.",
    oneThingToKnow: "Turf careers can be operational and seasonal. Experience managing real sites may carry as much weight as the classroom foundation for employers.",
    questions: [
      "Would you enjoy managing living systems under performance pressure?",
      "Are you comfortable with operational work that can be seasonal?",
    ],
  },
  architecture: {
    studyExperience: "Studio is the center of this major. You’ll make and revise design work through critique, learning to defend choices while balancing how a space looks with how people use it.",
    oneThingToKnow: "Becoming a licensed architect continues beyond the bachelor’s degree. Review Clemson’s degree path and the professional requirements before mapping your timeline.",
    questions: [
      "Do you enjoy revising work after direct critique?",
      "Are you prepared for the education and licensure path beyond this degree?",
    ],
  },
  "construction-science-management": {
    studyExperience: "You’ll learn how a building moves from drawings to a coordinated job site. The work centers on planning and technical documents, with team decisions that affect cost and schedule.",
    oneThingToKnow: "This major prepares you for project responsibility, but leadership roles usually grow through experience on real construction teams after graduation.",
    questions: [
      "Would coordinating people and details energize you or drain you?",
      "Do you want responsibility that grows through job-site experience?",
    ],
  },
  "landscape-architecture": {
    studyExperience: "Studio work asks you to shape outdoor spaces around people and natural systems. You’ll draw and model ideas, then revise them as site conditions and critique expose what needs to change.",
    oneThingToKnow: "Landscape architecture is its own professional field, not a lighter version of architecture or environmental science. The portfolio and licensure path deserve attention.",
    questions: [
      "Do you enjoy designing with both people and natural systems in mind?",
      "Are you ready to build a portfolio and understand professional licensure?",
    ],
  },
  "automotive-engineering": {
    studyExperience: "Expect engineering to feel physical and iterative. You’ll model vehicle systems and test ideas, then return to the design when the data shows that something still needs work.",
    oneThingToKnow: "The major is vehicle-focused, but the example careers remain broader engineering roles. Check whether that specialization matches the industries you actually want.",
    questions: [
      "Do vehicle systems genuinely interest you beyond being a car enthusiast?",
      "Would you prefer specialized vehicle work or broader mechanical engineering?",
    ],
  },
  bioengineering: {
    studyExperience: "You’ll use engineering tools on problems rooted in biology and health. Design projects and lab work ask you to move between technical calculations and the messier reality of living systems.",
    oneThingToKnow: "Some research and medical-science paths commonly involve advanced study. A bachelor’s can still support technical roles, but the target career matters.",
    questions: [
      "Are you comfortable moving between engineering calculations and biological uncertainty?",
      "Does your target career require graduate or professional school?",
    ],
  },
  "biosystems-engineering": {
    studyExperience: "You’ll design around biological systems instead of treating nature as a fixed input. Expect field measurements and lab work, followed by engineering decisions about agriculture or water resources.",
    oneThingToKnow: "The degree crosses several industries, so the curriculum path and internships you choose will help employers understand your focus clearly.",
    questions: [
      "Would you enjoy engineering problems shaped by living systems and field conditions?",
      "Which industry would you want your projects and internships to signal?",
    ],
  },
  "chemical-engineering": {
    studyExperience: "Much of the work begins with math and ends with a process that must operate safely. You’ll model reactions and transport, then test how those ideas hold up in a lab or design project.",
    oneThingToKnow: "The degree is broader than working with chemicals at a bench. Manufacturing and process design are central parts of the field.",
    questions: [
      "Do you enjoy using math to understand processes at scale?",
      "Would process design interest you more than bench chemistry alone?",
    ],
  },
  "civil-engineering": {
    studyExperience: "You’ll study how infrastructure behaves under real forces and real constraints. Design work and field measurements connect the calculations to roads or structures that people depend on every day.",
    oneThingToKnow: "Professional engineering licensure can matter later even when the first job only requires the bachelor’s degree. It is worth understanding that sequence early.",
    questions: [
      "Would designing infrastructure feel meaningful when the work moves slowly?",
      "Have you considered whether professional licensure matters for your goals?",
    ],
  },
  "computer-engineering": {
    studyExperience: "You’ll move back and forth between hardware and software. Circuit labs make the electronics tangible, while programming and systems work show how the pieces communicate under real constraints.",
    oneThingToKnow: "Students who only enjoy coding may prefer computer science. This major expects comfort with circuits and the physical side of computing.",
    questions: [
      "Do circuits interest you as much as code?",
      "Would you rather build complete computing systems than focus only on software?",
    ],
  },
  "computer-information-systems": {
    studyExperience: "You’ll look at technology through the needs of an organization. Programming matters, but so does understanding how people use data and how a system fits the work around it.",
    oneThingToKnow: "The degree can open technical and business-facing paths. Project leadership roles usually come after experience rather than immediately at graduation.",
    questions: [
      "Do you enjoy understanding why an organization needs a system?",
      "Would you prefer a technical role or one closer to project leadership?",
    ],
  },
  "computer-science": {
    studyExperience: "You’ll spend a lot of time turning vague problems into precise instructions. Coding is the visible part, but mathematical reasoning and testing are what make the software reliable.",
    oneThingToKnow: "The degree supports several computing careers, yet internships and a body of finished work often make the first job search much more concrete.",
    questions: [
      "Do you enjoy debugging when the answer is not obvious?",
      "Are you building experience outside class for the roles you want?",
    ],
  },
  "electrical-engineering": {
    studyExperience: "You’ll work with systems that are often invisible until they fail. Labs and computation help you understand circuits or signals, then design projects ask you to make those ideas behave reliably.",
    oneThingToKnow: "Electrical engineering covers several distinct directions. Course choices can move you toward power or controls, so read the technical electives instead of relying on the title.",
    questions: [
      "Do invisible systems and signal behavior hold your attention?",
      "Which electrical specialty do you want your electives to explore?",
    ],
  },
  "environmental-engineering": {
    studyExperience: "You’ll use engineering to solve problems involving water and pollution. Field data and lab results feed into designs that must protect people while working within physical and regulatory limits.",
    oneThingToKnow: "Environmental scientist and environmental engineer are not interchangeable roles. The engineering path brings heavier design requirements and may lead toward professional licensure.",
    questions: [
      "Would you enjoy designing within both physical and regulatory limits?",
      "Do you want an engineering role or an environmental science role?",
    ],
  },
  geology: {
    studyExperience: "Some of the most important learning happens outside. You’ll examine Earth materials in the field, then bring observations back to maps and lab work to explain what happened.",
    oneThingToKnow: "Field-based geoscience can involve travel and uneven conditions. Research or specialized technical paths may also make graduate study useful.",
    questions: [
      "Do you want fieldwork to be part of your education?",
      "Would travel or graduate study fit the geoscience path you picture?",
    ],
  },
  "industrial-engineering": {
    studyExperience: "You’ll study why a system wastes time or produces inconsistent results. Modeling and data analysis help reveal the problem, then team design work turns that evidence into a better process.",
    oneThingToKnow: "This is engineering focused on systems rather than one product. Students should be comfortable working with data and with the people inside the process.",
    questions: [
      "Do you notice inefficient systems and want to rebuild them?",
      "Are you comfortable balancing mathematical models with how people actually work?",
    ],
  },
  "materials-science-engineering": {
    studyExperience: "You’ll connect a material’s internal structure to how it behaves in the real world. Lab testing and microscopy make those relationships visible, while design work asks you to choose the right material for a job.",
    oneThingToKnow: "The major can lead toward research or manufacturing. Some science-heavy roles commonly value advanced study beyond the bachelor’s degree as well.",
    questions: [
      "Do you enjoy explaining performance from evidence at a microscopic scale?",
      "Would you rather work in research or closer to manufacturing?",
    ],
  },
  "mechanical-engineering": {
    studyExperience: "You’ll use math to predict how physical systems move and use energy. Labs and prototypes expose where the model falls short, so redesign is part of the learning rather than a mistake.",
    oneThingToKnow: "Mechanical engineering is deliberately broad. Technical electives and project experience are what begin turning that breadth into a recognizable direction.",
    questions: [
      "Do you enjoy testing a physical idea until it works?",
      "Which projects will help turn a broad degree into your direction?",
    ],
  },
  biochemistry: {
    studyExperience: "You’ll move carefully between chemical reactions and living cells. Lab work is central, and the strongest explanations usually depend on careful measurement rather than memorizing a pathway alone.",
    oneThingToKnow: "Many research-intensive or medical-science careers involve graduate education. The bachelor’s degree can still lead to laboratory work while you decide.",
    questions: [
      "Do chemical explanations of biological systems hold your attention?",
      "Does your preferred career require graduate or professional study?",
    ],
  },
  "biological-sciences": {
    studyExperience: "You’ll study life at several scales and learn how to build evidence about it. Labs or fieldwork matter because the major is as much about asking testable questions as knowing facts.",
    oneThingToKnow: "Biology keeps many doors open, but that flexibility makes experience important. Research and internships can give the degree a clearer direction.",
    questions: [
      "Do you enjoy building evidence more than memorizing biological facts?",
      "Which experience will give this flexible degree a clearer direction?",
    ],
  },
  chemistry: {
    studyExperience: "You’ll spend substantial time measuring what happened rather than guessing why. Laboratory work and quantitative analysis train you to connect molecular behavior with evidence you can defend clearly.",
    oneThingToKnow: "A bachelor’s can support laboratory and quality roles. Research-centered chemistry careers often become more specialized through graduate study over time.",
    questions: [
      "Do you like precise laboratory work and quantitative explanations?",
      "Would you prefer an applied laboratory role or research specialization?",
    ],
  },
  "data-science": {
    studyExperience: "You’ll clean and question data before any model becomes useful. Coding and statistics work together, but communicating what the result does not prove is just as important to others.",
    oneThingToKnow: "The title covers many industries and job types. Projects that show how you handled imperfect data can help define your direction.",
    questions: [
      "Do you enjoy questioning a dataset before modeling it?",
      "Which projects will show the kind of problems you want to solve?",
    ],
  },
  genetics: {
    studyExperience: "You’ll investigate how inherited information becomes a biological outcome. Lab experiments and data analysis meet in this major, especially when a result is less tidy than the original hypothesis.",
    oneThingToKnow: "Research-heavy genetics careers often continue into graduate study. Laboratory or technical roles can provide earlier entry with the bachelor’s degree.",
    questions: [
      "Do you enjoy experiments whose results may challenge the hypothesis?",
      "Would graduate study fit the genetics career you have in mind?",
    ],
  },
  "mathematical-sciences": {
    studyExperience: "You’ll spend less time plugging numbers into formulas and more time asking why a method works. Proof and modeling build different habits, and both require patience with problems that resist a quick answer.",
    oneThingToKnow: "Some mathematician and statistician roles commonly favor advanced study. Actuarial work follows a different path built around professional exams instead.",
    questions: [
      "Do you enjoy proving why an answer works?",
      "Would professional exams or graduate study fit your likely path?",
    ],
  },
  microbiology: {
    studyExperience: "You’ll work with organisms that cannot be understood by observation alone. Culture methods and molecular tools turn small biological changes into evidence about health or environmental systems around us.",
    oneThingToKnow: "Medical and research paths may involve graduate education. The bachelor’s degree can also support laboratory roles focused on testing or quality.",
    questions: [
      "Are you patient with careful laboratory technique and repeated testing?",
      "Does your target role require advanced study or a specific credential?",
    ],
  },
  physics: {
    studyExperience: "You’ll use mathematics to describe systems that may not match everyday intuition. Labs and computation test those models, and a strong result still has to survive careful measurement.",
    oneThingToKnow: "Physics is a flexible foundation rather than a single job pipeline. Research careers commonly involve graduate study, while technical work can begin earlier.",
    questions: [
      "Do abstract mathematical models feel satisfying rather than distant?",
      "Would graduate study fit the physics career you are considering?",
    ],
  },
  "health-science": {
    studyExperience: "You’ll study health beyond one patient or one clinic. Case work and community projects ask how systems shape outcomes, then research methods help you judge whether an intervention worked.",
    oneThingToKnow: "The degree can support several health paths, but management and epidemiology often require experience or advanced study after the bachelor’s degree.",
    questions: [
      "Do population-level health problems interest you more than direct clinical care?",
      "Does your preferred role require experience or graduate training?",
    ],
  },
  nursing: {
    studyExperience: "You’ll learn through science coursework and supervised clinical practice. Simulation gives you room to build judgment, but real patient care also demands communication when the situation changes quickly.",
    oneThingToKnow: "Registered nursing can begin with the bachelor’s degree and licensure. Nurse practitioner roles require graduate education, while management usually comes with experience.",
    questions: [
      "Can you stay thoughtful when a clinical situation changes quickly?",
      "Do your long-term goals require graduate nursing education?",
    ],
  },
} as const satisfies Record<string, ClemsonMajorDecisionLens>;

export function getClemsonMajorDecisionLens(majorId: string) {
  return clemsonMajorDecisionLenses[majorId as keyof typeof clemsonMajorDecisionLenses];
}
