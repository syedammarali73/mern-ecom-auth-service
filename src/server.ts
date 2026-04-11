function welcome(name: string) {
    console.log('Welcome, ' + name);
    console.log('test1');

    const user = {
        name: 'syed',
    };
    const fname = user.name;
    return name + fname;
}

welcome('ammar');
