const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question("Enter student score: ", (scoreInput) => {
  const score = Number(scoreInput);

  let evaluation = "";
  if (score >= 90 && score <= 100) {
    evaluation = "Outstanding";
  } else if (score >= 85 && score <= 89) {
    evaluation = "Very Satisfactory";
  } else if (score >= 80 && score <= 84) {
    evaluation = "Satisfactory";
  } else if (score >= 75 && score <= 79) {
    evaluation = "Fairly Satisfactory";
  } else if (score < 75) {
    evaluation = "Did Not Meet Expectations (Failed)";
  } else {
    evaluation = "Invalid Score";
  }

  const status = score >= 75 ? "Passed" : "Failed";

  console.log("\n==========================================");
  console.log("       STUDENT GRADE EVALUATION           ");
  console.log("==========================================");
  console.log("Score:", score);
  console.log("Evaluation Result:", evaluation);
  console.log("Status:", status);
  console.log("==========================================");

  rl.close();
});