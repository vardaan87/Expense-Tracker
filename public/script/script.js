const handleSignup = async (event) => {
  event.preventDefault();
  const name = event.target.name.value;
  const email = event.target.email.value;
  const password = event.target.password.value;

  const user = {
    name,
    email,
    password,
  };

  try {
    const response = await axios.post("/user/signup", user);
    if (response.data.success) {
      //   alert("SignUp Successfull");
      event.target.reset();
      window.location.href = "/index.html";
    }
  } catch (error) {
    console.log(error);
  }
};

const handelLogin = async (event) => {
  event.preventDefault();

  const email = event.target.email.value;
  const password = event.target.password.value;

  const user = { email, password };

  try {
    const response = await axios.post("/user/login", user);

    if (response.data.success) {
      alert(response.data.message);
    }
  } catch (error) {
    console.error(error.message);
  }
};
