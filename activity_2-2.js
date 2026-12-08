const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Midterm = ", (midtermInput) => {
  rl.question("Final = ", (finalInput) => {
    rl.question("Age = ", (ageInput) => {
      rl.question("ID = ", (idInput) => {

        const midterm = Number(midtermInput);
        const finalGrade = Number(finalInput);
        const age = Number(ageInput);
        const studentId = idInput.trim();

        const average = (midterm + finalGrade) / 2;
        const passing = average >= 75;
        const adult = age >= 18;
        const haveAnID = studentId.length > 0;
        const authorized = passing && adult && haveAnID;

        console.log("\nAverage:", average);
        console.log("Passing:", passing);
        console.log("Adult:", adult);
        console.log("Have an ID?:", haveAnID);
        console.log("Authorized?:", authorized);

        rl.close();
      });
    });
  });
});