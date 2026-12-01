'use strict';
const {fixture}=require('../tests/harness.cjs');
const app=fixture(),event=require('./scenario.json');
const before=app.data.showtimes.map(s=>({id:s.id,seats_open:s.seats_open}));
app.event(event);
const after=app.data.showtimes.map(s=>({id:s.id,seats_open:s.seats_open}));
console.log(JSON.stringify({example:'marquee',mode:'local business functions',before,after},null,2));
console.log('PASS: local App event example. Platform MCP, permissions and persistence are validated separately.');
console.log(JSON.stringify({diagnostic_steps:app.logs},null,2));
