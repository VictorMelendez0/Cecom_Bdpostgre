const bcrypt = require('bcrypt');

async function generarHash() {

    const password = 'Miguel2014';

    const hash = await bcrypt.hash(password, 10);

    console.log(hash);
}

generarHash();