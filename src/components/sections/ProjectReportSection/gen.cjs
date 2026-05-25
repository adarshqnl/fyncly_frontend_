const fs = require('fs');
const lines = [];
const w = (...args) => lines.push(...args);

w(`import React from 'react';`);
w(`const fmt=(n)=>'\u20B9'+Number(n||0).toLocaleString('en-IN');`);
w(`const orNA=(v)=>v||'\u2014';`);
w(`function calcTotals(form){`);
w(`  const c=(k)=>parseFloat(form[k])||0;`);
w(`  const totalCost=c('landCost')+c('regFees')+c('construction')+c('machinery')+c('auxiliary')+c('installation')+(form.businessRequirements||[]).reduce((a,r)=>a+(parseFloat(r.cost)||0),0);`);
w(`  const totalRev=c('revenueSalesUnits')*c('revenuePricePerUnit');`);
w(`  const totalExp=c('expenseSalary')+c('expenseRent')+c('expenseMaintenance')+c('expenseFuel')+c('expenseStationery')+c('expenseInternet')+c('rawMaterial')+c('labor')+c('utility');`);
w(`  return{totalCost,totalRev,totalExp,netProfit:totalRev-totalExp};`);
w(`}`);

fs.writeFileSync('_part1.txt', lines.join('\n'), 'utf8');
console.log('Part1 written', lines.length, 'lines');
