import {useState } from 'react';
import { useDispatch } from 'react-redux';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';
import "../../style/auth.css";
import Loader from '../loader/loader';

// import { encyrpt, decrypt } from '../../utilities/crypto';
import { generateToken } from '../../utilities/axios';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { loginData } from '../../features/LoginSlice';
import { useNavigate } from 'react-router-dom';
import { AxiosError } from '../../utilities/SessionExpiry';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
// import { loginSuccess, clearLoginData } from '../../features/LoginSlice';
// import { restrictMerchantApi, dashboardSuccess } from '../../features/DashboardSlice'; 

const Signin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate()

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [loader, setLoader] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

//   const token = useSelector((state) => state.auth.token);
//   const permissionIdsRaw = useSelector((state) => state.auth.dashboardList?.permission_ids || '[]');


  const validateEmail = (email) =>
    /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);

const handleLogin = async () => {
  try {
    setLoader(true);
    const data = encryptLocal(JSON.stringify({ email, password }));
    console.log(data)
    const response = await generateToken({  data });
    console.log("Login response:", response);

    console.log("Login response:", response?.response?.data?.data);
    // const error = JSON.parse(decrypt( response?.response?.data?.data));
    const userData = JSON.parse(decryptLocal(response?.data || response?.response?.data?.data));
    console.log("userData",userData)
    if (userData?.Status === "200") {
      console.log(userData?.Status);
      setEmailError('');
      setPasswordError('');
      navigate("/account/utr-update"); 
      ToastSuccess(userData?.msg)
      dispatch(loginData(userData));
    } else {
        ToastError(userData?.Msg)
    }

  } 
  catch (error) {
    console.error("error",error);
    const data =  (error?.response?.data)
    console.log("data",data)
    const errorData = JSON.parse(decryptLocal(error?.response?.data?.data))
    console.log("errorData",errorData)
    ToastError(errorData || "Login failed. Please try again.");
  } finally {
    setLoader(false);
  }
};

const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address.");
      return;
    }
    if (!password) {
      setPasswordError("Please enter your password.");
      return;
    }

    setEmailError('');
    setPasswordError('');
    handleLogin();
  };

  return (
    <div className="signin__conatainer">
      <div className="signIn__content flex items-center h-full">
        <div className="signIn__form p-5 sm:p-10">
          {/* <span className="signIn__title block mb-7">Login</span> */}
          <form onSubmit={handleSubmit} autoComplete="off">
            <div className="text-center text-xl font-semibold pb-5">Sign In</div>

            <div>
              <span className="input__label mb-2 block">Email Address</span>
              <input
                placeholder="Enter Email Address"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="popup__input px-3 sm:px-4"
              />
              {emailError && <span className="error__msg">{emailError}</span>}
            </div>

            <div className="mt-5">
              <span className="input__label text-black mb-2 block">Password</span>
              <div className="password__signIn text-[#000] flex items-center px-3 sm:px-4">
                <input
                  placeholder="Enter Password"
                  type={isPasswordVisible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="password__input"
                />
                <span onClick={() => setIsPasswordVisible((prev) => !prev)}>
                  {isPasswordVisible ? <FaRegEye /> : <FaRegEyeSlash />}
                </span>
              </div>
              {passwordError && <span className="error__msg">{passwordError}</span>}
            </div>

            <div className="mt-10">
              {loader ? (
                <button className="signLoader__btn grid place-content-center" disabled>
                  <Loader />
                </button>
              ) : (
                <button className="login__btn cursor-pointer" type="submit">
                  Login
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Signin;
