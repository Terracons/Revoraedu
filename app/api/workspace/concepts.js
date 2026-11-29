const concepts = [
[
"Which numbers include zero and the positive counting numbers?|Whole numbers|Irrational numbers|Negative integers",
"What is the intersection of disjoint sets?|The empty set|Their union|The larger set",
"Which operation reverses exponentiation when finding the exponent?|Logarithm|Multiplication|Absolute value",
"What is the domain of f(x) = 1/x over the reals?|All real numbers except zero|Only positive integers|All real numbers",
"A quadratic has discriminant zero. How many distinct real roots does it have?|One|Two|None",
"Which identity holds for every real angle t?|sin²t + cos²t = 1|sin t + cos t = 1|tan t + cos t = 0",
"What is the common ratio of 3, 6, 12, 24?|2|3|6",
"Which event has probability zero in a finite uniform sample space?|An impossible event|A certain event|Every elementary event",
"What is the transpose of a row vector?|A column vector|Its reciprocal|Its negative",
"Which matrix leaves a vector unchanged under multiplication?|Identity matrix|Zero matrix|Singular matrix",
"How are perpendicular nonvertical line slopes related?|Their product is −1|Their sum is 1|They are equal",
"What is the modulus of 3 + 4i?|5|7|1",
"Which function is even?|Cosine|Sine|Tangent",
"Which property characterises a one-to-one function?|Distinct inputs have distinct outputs|Every output is positive|All inputs have one common output",
"How many radians are in half a rotation?|π|2π|π/2",
"What is the median of 1, 2, 8, 9, 20?|8|9|2",
"What is the complement of an event with probability 0.3?|0.7|0.3|1.3",
"Which expression factors x² − 9?|(x − 3)(x + 3)|(x − 9)(x + 1)|(x − 3)²",
"What is the remainder when x² + 1 is divided by x − 2?|5|3|0",
"What is the gradient of a horizontal line?|Zero|One|Undefined"
],[
"Which quantity is a vector?|Displacement|Distance|Mass",
"Which unit measures impulse?|Newton second|Watt|Pascal",
"What does the area under a velocity-time graph represent?|Displacement|Acceleration|Power",
"What does the slope of a position-time graph represent?|Velocity|Force|Work",
"Which force acts towards the centre of circular motion?|Net centripetal force|Tangential force|Weight in every case",
"What is conserved in an isolated collision?|Total momentum|Each speed|Each kinetic energy",
"What energy is stored in a compressed ideal spring?|Elastic potential energy|Thermal energy|Nuclear energy",
"Which material property measures resistance to stretching elastically?|Young modulus|Density|Specific heat",
"Which wave can travel through a vacuum?|Light|Sound|Water waves",
"Which instrument measures atmospheric pressure?|Barometer|Ammeter|Calorimeter",
"When does static friction reach its limiting value?|Just before slipping|Only at rest with zero applied force|Only after sliding",
"What happens to kinetic energy when speed doubles at constant mass?|It quadruples|It doubles|It halves",
"Which heat transfer mechanism involves bulk fluid motion?|Convection|Conduction|Radiation",
"What is the SI base unit of temperature?|Kelvin|Degree Celsius|Joule",
"Which quantity is the turning effect of a force?|Torque|Momentum|Power",
"Which condition describes translational equilibrium?|Zero resultant force|Zero position|Zero speed",
"How does sound propagate in air?|Longitudinal waves|Transverse electric waves|Surface waves only",
"What does an ideal ammeter measure?|Current|Potential difference|Resistance directly",
"How does gravitational force change when separation doubles?|It falls to one quarter|It doubles|It halves",
"What is the unit of capacitance?|Farad|Henry|Tesla"
],[
"Which particle defines the atomic number?|Proton|Neutron|Electron pair",
"What differs between isotopes of one element?|Neutron count|Proton count|Atomic number",
"Which bond shares electron pairs?|Covalent|Ionic|Metallic lattice only",
"Which bond usually forms between sodium and chlorine?|Ionic|Nonpolar covalent|Hydrogen",
"What is oxidation in electron terms?|Loss of electrons|Gain of electrons|Sharing neutrons",
"What does a catalyst lower?|Activation energy|Product enthalpy|Reactant concentration necessarily",
"Which variable remains constant during Boyle’s law for fixed gas amount?|Temperature|Pressure|Volume",
"Which element is a noble gas?|Argon|Fluorine|Sodium",
"What does an acid donate in Brønsted theory?|A proton|A neutron|An electron pair",
"What is the pH of neutral water at 25 °C?|7|0|14",
"Which separation uses differences in boiling point?|Distillation|Filtration|Sieving",
"Which mixture scatters light by the Tyndall effect?|A colloid|An ideal molecular solution|Pure water",
"Which subshell holds up to six electrons?|p|s|d",
"Which compound is a hydrocarbon?|Methane|Ethanol|Carbon dioxide",
"What is an exothermic reaction associated with?|Negative enthalpy change|Positive enthalpy change|Zero heat exchange always",
"Which substance is oxidised in a redox reaction?|The reducing agent|The oxidising agent|Every spectator ion",
"What happens at dynamic equilibrium?|Forward and reverse rates are equal|Both reactions stop|All concentrations are equal",
"What is the conjugate base of HCl?|Cl⁻|H₂Cl⁺|Cl₂",
"Which law requires equal atom counts before and after balancing an ordinary reaction?|Conservation of mass|Boyle’s law|Charles’s law",
"Which term describes the reactant consumed first?|Limiting reagent|Catalyst|Solvent"
]];
export function conceptQuestions(course){
 return concepts[course].map(line=>{
  const [text,correct,...others]=line.split("|");
  const key=Math.floor(Math.random()*3);
  others.splice(key,0,correct);
  return [text,others,key,correct];
 });
}
