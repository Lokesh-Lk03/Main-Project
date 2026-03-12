const fetch = require('node-fetch');
async function run() {
    let res = await fetch('http://localhost:5001/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id: 'admin', password: 'admin'})
    });
    let data = await res.json();
    let token = data.token;
    res = await fetch('http://localhost:5001/api/complaints', {
        headers: {'Authorization': 'Bearer ' + token}
    });
    data = await res.json();
    console.log(JSON.stringify(data.data.slice(0, 5), null, 2));
}
run();
