import * as argon2 from "argon2";

async function main() {
  const password = "TestPassword123!";

  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const hash2 = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  console.log("Original password:", password);
  console.log("Password hash:", hash);
  console.log("Password hash2:", hash2);

  const valid = await argon2.verify(hash, password);
  const invalid = await argon2.verify(hash, password);
  //   const invalid = await argon2.verify(hash, "WrongPassword");

  console.log("Correct password:", valid);
  console.log("Wrong password:", invalid);
}

main().catch(console.error);
