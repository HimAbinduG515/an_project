import { Routes } from '@angular/router';


import { Comp1 } from './Pages/comp1/comp1';
import { Comp2 } from './Pages/comp2/comp2';
import { Comp3 } from './Pages/comp3/comp3';
import { Comp4 } from './Pages/comp4/comp4';
import { Comp5 } from './Pages/comp5/comp5';
import { Global } from './Pages/global/global';
import { Comp6 } from './Pages/comp6/comp6';
import { Tables } from './Pages/tables/tables';
import { BatchDetails } from './Pages/batch-details/batch-details';
import { SpDetails } from './Pages/sp-details/sp-details';

export const routes: Routes = [
  { path: '', redirectTo: 'tables', pathMatch: 'full' },
  {
    path: 'global', component: Global, children: [
      { path: 'comp1', component: Comp1 },
      { path: 'comp2', component: Comp2 },
      { path: 'comp3', component: Comp3 },
      { path: 'comp4', component: Comp4 },
      { path: 'comp5', component: Comp5 },
      { path: 'comp6', component: Comp6 },
    ]
  },
  { path: 'tables', component: Tables },
  { path: 'batch/:id', component: BatchDetails },
  { path: 'sp/:id', component: SpDetails },
];
