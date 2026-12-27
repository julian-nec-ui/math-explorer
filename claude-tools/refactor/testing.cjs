require('./monkey.cjs')('testing').catch(e => { console.log('FAIL', e.message.slice(0, 300)); process.exit(1); });
