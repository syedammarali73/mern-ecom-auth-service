function welcome(name: string) {
    console.log('Welcome, ' + name);
    console.log('test');

    const user = {
        name: 'syed',
    };
    const fname = user.name;
    return name + fname;
}

welcome('ammar');
