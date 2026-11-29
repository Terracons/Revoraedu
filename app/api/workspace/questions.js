import {conceptQuestions} from "./concepts";
export function makeQuestion(course,index,n){
 const b=n+2;
 const bank=[
 [
 ["What is the cardinality of a set containing "+n+" distinct integers?",n],
 ["Solve 3x + 2 = "+(3*n+2)+".",n],
 ["Find the slope of y = "+n+"x + 4.",n],
 ["Find the next term: "+n+", "+(n+3)+", "+(n+6)+", …",n+9],
 ["Find the sum of the roots of x² − "+(n+b)+"x + "+n*b+" = 0.",n+b],
 ["What is the determinant of a diagonal matrix with diagonal entries "+n+" and 2?",2*n],
 ["How many ordered pairs are in A × B if the sets have "+n+" and 3 elements?",3*n],
 ["Evaluate log₂(2^"+n+").",n],
 ["Find the mean of "+n+" and "+b+".",n+1],
 ["Evaluate the derivative of x² at x = "+n+".",2*n]
 ],
 [
 ["A runner covers "+(4*n)+" m in 4 s. Find average speed in m/s.",n],
 ["Find the force in newtons on a 2 kg body accelerating at "+n+" m/s².",2*n],
 ["Find momentum in kg m/s for 3 kg travelling at "+n+" m/s.",3*n],
 ["A "+n+" N force acts parallel to a 4 m displacement. Find work in joules.",4*n],
 ["Find power in watts for "+(5*n)+" J delivered in 5 s.",n],
 ["Find density in kg/m³ for "+(2*n)+" kg occupying 2 m³.",n],
 ["A motor rotates "+(6*n)+" times in 6 seconds. Find frequency in Hz.",n],
 ["Find pressure in Pa for "+(3*n)+" N spread over 3 m².",n],
 ["An object gains "+(2*n)+" m/s in 2 s. Find its average acceleration in m/s².",n],
 ["Find weight in newtons for "+n+" kg at g = 10 m/s².",10*n]
 ],
 [
 ["Find the mass in grams of "+n+" mol of water at 18 g/mol.",18*n],
 ["How many moles are in "+(44*n)+" g CO₂ at 44 g/mol?",n],
 ["How many moles of H atoms are in "+n+" mol H₂?",2*n],
 ["Find concentration in mol/L for "+(2*n)+" mol in 2 L.",n],
 ["Each formula unit of NaCl has two ions. How many moles of ions form from "+n+" mol?",2*n],
 ["How many moles of O atoms are in "+n+" mol O₃?",3*n],
 ["A sample has "+n+" protons and "+b+" neutrons. Find its mass number.",n+b],
 ["How many electrons does a neutral atom with "+n+" protons have?",n],
 ["Calculate the volume in litres of "+n+" mol of gas at 24 L/mol.",24*n],
 ["How many moles of methane contain "+(4*n)+" mol of hydrogen atoms?",n]
 ]];
 const [text,value]=bank[course][index];const key=(n+index)%3;
 const options=[value+1,value+2,value+3];options[key]=value;
 const methods=[["Count the distinct members.","Subtract 2 from both sides and divide by 3.","Read the coefficient of x.","Add the common difference of 3.","Use the negative coefficient of x in this monic quadratic.","Multiply the diagonal entries.","Multiply the two set sizes.","A base-two logarithm gives the exponent of two.","Add the values and divide by two.","The derivative is 2x."],["Divide distance by time.","Multiply mass by acceleration.","Multiply mass by velocity.","Multiply force by parallel displacement.","Divide work by time.","Divide mass by volume.","Divide revolutions by seconds.","Divide force by area.","Divide velocity change by elapsed time.","Multiply mass by g."],["Multiply moles by molar mass.","Divide mass by molar mass.","Count two H atoms per molecule.","Divide amount by solution volume.","Count two ions per formula unit.","Count three atoms per molecule.","Add proton and neutron counts.","Electron and proton counts are equal.","Multiply amount by molar volume.","Divide hydrogen amount by four."]];
 return [text,options.map(String),key,methods[course][index]];
}
export function examBank(course){
 const items=Array.from({length:10},(_,i)=>makeQuestion(course,i,2+Math.floor(Math.random()*12)));
  const base=items[9],truth=Math.random()<0.5;
 const proposed=base[1][truth?base[2]:(base[2]+1)%3];
 items[9]=[base[0]+" Proposed answer: "+proposed+". Is that correct?",["True","False"],truth?0:1,base[3]+" The value is "+base[1][base[2]]+"."];
 items.push(...conceptQuestions(course));
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}return items;
}


