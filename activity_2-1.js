const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Enter First Name: ", (firstName) => {
  rl.question("Enter Middle Name: ", (middleName) => {
    rl.question("Enter Last Name: ", (lastName) => {
      rl.question("Enter Age: ", (ageInput) => {
        rl.question("Enter Address: ", (address) => {
          rl.question("Enter Course: ", (course) => {
            rl.question("Enter Year Level: ", (yearInput) => {
              rl.question("Is Enrolled? (true/false): ", (statusInput) => {
                rl.question(
                  "Enter 3 subjects separated by commas (e.g. Math, Science, History): ",
                  (subjectsInput) => {

             
                    const age = Number(ageInput);
                    const yearLevel = Number(yearInput);
                    const isEnrolled = statusInput.toLowerCase() === "true";

                    const middleInitial = middleName.charAt(0).toUpperCase() + ".";

                    const subjects = subjectsInput
                      .split(",")
                      .map(s => s.trim());

                    const fullName = `${firstName} ${middleName} ${lastName}`;

   
                    const studentProfile = {
                      fullName: fullName,
                      age: age,
                      address: address,
                      course: course,
                      yearLevel: yearLevel,
                      isEnrolled: isEnrolled,
                      middleInitial: middleInitial,
                      subjects: subjects
                    };

                 
                    console.log("\n==========================================");
                    console.log("           STUDENT PROFILE");
                    console.log("==========================================");

                    console.log(
                      "Full Name:",
                      studentProfile.fullName,
                      "| Type:",
                      typeof studentProfile.fullName
                    );

                    console.log(
                      "Age:",
                      studentProfile.age,
                      "| Type:",
                      typeof studentProfile.age
                    );

                    console.log(
                      "Address:",
                      studentProfile.address,
                      "| Type:",
                      typeof studentProfile.address
                    );

                    console.log(
                      "Course:",
                      studentProfile.course,
                      "| Type:",
                      typeof studentProfile.course
                    );

                    console.log(
                      "Year Level:",
                      studentProfile.yearLevel,
                      "| Type:",
                      typeof studentProfile.yearLevel
                    );

                    console.log(
                      "Student Status (Enrolled):",
                      studentProfile.isEnrolled,
                      "| Type:",
                      typeof studentProfile.isEnrolled
                    );

                    console.log(
                      "Middle Initial:",
                      studentProfile.middleInitial,
                      "| Type:",
                      typeof studentProfile.middleInitial
                    );

                    console.log("------------------------------------------");

                    console.log(
                      "Subjects Array:",
                      studentProfile.subjects
                    );

                    console.log(
                      "Type of Subjects:",
                      typeof studentProfile.subjects,
                      "(Is Array:",
                      Array.isArray(studentProfile.subjects) + ")"
                    );

                    console.log(
                      "Type of Student Object:",
                      typeof studentProfile
                    );

                    console.log("==========================================");

                    // Close readline
                    rl.close();
                  }
                );
              });
            });
          });
        });
      });
    });
  });
});