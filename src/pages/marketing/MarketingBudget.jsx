import React, { useEffect, useState } from 'react';
import { BiEditAlt } from 'react-icons/bi';
import { FaPhoneAlt } from 'react-icons/fa';
import { GoDotFill } from 'react-icons/go';
import { HiOutlineMailOpen } from 'react-icons/hi';
import { budgetListSuccess } from './MarketingSlice';
import { budgetUpdate, marketingAddBudget, marketingBudgetList } from '../../utilities/axios';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { AxiosError } from '../../utilities/SessionExpiry';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { IoCloseSharp } from 'react-icons/io5';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { gettelemetry } from '../../utilities/Api.config';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';

const MarketingBudget = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [popup, setPopup] = useState(false);
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [mainSelection, setMainSelection] = useState(null);
  const [updatePopup, setUpdatePopup] = useState(false);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const itemsPerPage = 10;
  const token = useSelector((state) => state.login?.login?.token);
  const budgetList = useSelector((state) => state.marketing?.budgetList);

  const [formDataError, setFormDataError] = useState({
    name: '',
    email: '',
    mobile: '',
    budget: ''
  });

  const [formData1, setFormData1] = useState({
    firstName: '',
    Number: '',
    id: '',
    status: '',
    email: '',
    budget: ''
  });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobile: '',
    budget: ''
  });

  const handleUpdatePopup = (item = null) => {
    if (item) {
      setFormData1({
        id: item?.id,
        firstName: item?.name,
        Number: item?.mobile,
        status: item?.status,
        email: item?.email,
        budget: item?.budget
      });
    } else {
      setFormData1({
        firstName: '',
        Number: '',
        id: '',
        status: 0,
        budget: '',
        email: ''
      });
    }
    setUpdatePopup(!updatePopup);
  };

  const fetchSupportUsersList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage,
      size: itemsPerPage,
      search: String(searchQuery) || ''
    };

    if (
      mainSelection !== null &&
      mainSelection !== undefined &&
      mainSelection.value !== undefined
    ) {
      params.status = mainSelection.value;
    }

    const queryString = new URLSearchParams(
      Object.entries(params).reduce((acc, [key, val]) => {
        acc[key] = String(val);
        return acc;
      }, {})
    ).toString();

    const url = `?${queryString}`;

    try {
      setLoader(true);
      const data = { telemetry: telemetryObj };

      const encryptedData = encryptLocal(JSON.stringify(data));
      const bodyData = { data: encryptedData };

      const response = await marketingBudgetList(url, token, navigate, bodyData);
      const decryptData = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decryptData);
      const total = parseInt(userData?.totalCount) || 0;
      setTotalPages(Math.ceil(total / itemsPerPage));
      dispatch(budgetListSuccess(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchSupportUsersList();
    }
  }, [token, mainSelection, currentPage, searchQuery]);

  const assignRole = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!formData.name.trim()) {
      errors.name = 'Name is required';
    } else if (!/^[A-Za-z\s]+$/.test(formData.name.trim())) {
      errors.name = 'Name must contain only letters';
    } else if (formData.name.trim().length < 3 || formData.name.trim().length > 25) {
      errors.name = 'Name must be 3–25 letters long';
    }

    if (!formData.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[\w-]+(\.[\w-]+)*@([\w-]+\.)+[a-zA-Z]{2,7}$/.test(formData.email)) {
      errors.email = 'Invalid email format';
    }

    if (!formData.mobile.trim()) {
      errors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobile)) {
      errors.mobile = 'Mobile number must be 10 digits';
    }

    if (!formData.budget.trim()) {
      errors.budget = 'Budget is required';
    } else if (!/^\d{1,7}$/.test(formData.budget)) {
      errors.budget = 'Enter a valid amount';
    }

    setFormDataError(errors);
    if (Object.keys(errors).length > 0) return;

    const data = {
      name: formData.name,
      email: formData.email,
      mobile: formData.mobile,
      budget: formData.budget
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await marketingAddBudget(payload, token, navigate);
      const decrypted = decryptLocal(res?.data?.data);
      const result = JSON.parse(decrypted);

      if (result?.status === '200') {
        setPopup(false);
        await fetchSupportUsersList({ token });
        ToastSuccess(result?.Msg);
        setFormData({ name: '', email: '', mobile: '', budget: '' });
        setFormDataError({});
      } else {
        ToastError(result?.data?.Err);
      }
    } catch (err) {
      ToastError('Something went wrong');
      console.error(err);
    }
  };

  const handlePopup = () => {
    setPopup(!popup);
  };

  const updateVendor = async (e) => {
    e.preventDefault();
    const data = {
      id: formData1?.id,
      name: formData1?.firstName,
      email: formData1?.email,
      mobile: formData1?.Number,
      budget: formData1?.budget,
      status: formData1.status
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await budgetUpdate(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);

      if (userData?.status === '200') {
        handleUpdatePopup();
        await fetchSupportUsersList({ token });
        setFormData1({ firstName: '', Number: '' });
        ToastSuccess(userData?.Msg);
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const { status, message, errors } = err.response.data;

        if (status === 401 || status === 500) {
          ToastError(message);
        } else if (statuscode === 422) {
          setFormDataError({
            emailId: errors?.email ? errors?.email[0] : '',
            phoneNumber: errors?.mobile ? errors?.mobile[0] : ''
          });
          ToastError(message);
        }
      }
    }
  };

  const handleInput1 = (e) => {
    const { name, value } = e.target;
    setFormData1((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const [formDataError1, setFormDataError1] = useState({
    firstName: '',
    Number: ''
  });

  return (
    <div>
      <div className='flex justify-between items-center'>
        {permission?.some((mod) => mod.module_id === 52 &&
          mod.permissions?.some((perm) => perm.permission_id === 206)) && (
            <button
              onClick={handlePopup}
              className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] px-5 text-sm py-2 rounded-md '
            >
              Add Budget
            </button>)}
        <div className="search__container flex items-center px-4">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="search"
            placeholder="Search here..."
          />
          <button onClick={fetchSupportUsersList} style={{ color: "#0A84FF" }}>
            <FiSearch />
          </button>
        </div>
      </div>

      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>Customer ID</th>
              <th>Created At</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone Number</th>
              <th>Budget</th>
              <th>Updated At</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
              <tr className='py-10'>
                <td colSpan="11" className="text-center">
                  <LoaderWrapper isLoading={loader} />
                </td>
              </tr>
            ) : budgetList?.length > 0 ? (
              budgetList.map((item, index) => (
                <tr key={item?.id}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td>{dayjs(item?.createdAt).format('YYYY-MM-DD HH:mm:ss')}</td>
                  <td>{item?.name}</td>
                  <td>{item?.email}</td>
                  <td>{item?.mobile}</td>
                  <td>{item?.budget}</td>
                  <td>{dayjs(item?.updatedAt).format('YYYY-MM-DD HH:mm:ss')}</td>
                  <td>
                    {item?.status === 1 ? (
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">Active</span>
                    ) : (
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">Inactive</span>
                    )}
                  </td>
                  <td>
                    {permission?.some((mod) => mod.module_id === 52 &&
                      mod.permissions?.some((perm) => perm.permission_id === 207)) && (
                        <button
                          onClick={() => handleUpdatePopup(item)}
                          className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] text-lg p-1 rounded-sm '
                        >
                          <BiEditAlt />
                        </button>)}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
        <div className='popup__content w-3/5 lg:w-2/4 px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block pb-5'>Add Budget</span>
            <div
              className='close__container grid place-content-center ml-auto cursor-pointer'
              onClick={handlePopup}
            >
              <span><IoCloseSharp className='close__icon' /></span>
            </div>
          </div>
          <form className='flex flex-col gap-y-3' onSubmit={assignRole}>
            <div>
              <span className='input__label mb-2 block'>Name</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Your Name'
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
              {formDataError.name && <span className="error__msg">{formDataError.name}</span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Email</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Your Email'
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              {formDataError.email && <span className="error__msg">{formDataError.email}</span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Mobile Number</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Your Mobile Number'
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
              />
              {formDataError.mobile && <span className="error__msg">{formDataError.mobile}</span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Budget</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Your Budget'
                value={formData.budget}
                onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
              />
              {formDataError.budget && <span className="error__msg">{formDataError.budget}</span>}
            </div>
            <div className='mt-10'>
              <button type="submit" className='submit__btn w-full h-12'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      <div className={`user__popupContainer flex justify-center ${updatePopup ? "open" : ""}`}>
        <div className='user__popup bg-[#fff] px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Update Budget</span>
            <div
              className='close__container grid place-content-center ml-auto cursor-pointer'
              onClick={handleUpdatePopup}
            >
              <span><IoCloseSharp className='close__icon' /></span>
            </div>
          </div>
          <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={updateVendor} autoComplete='off'>
            <div>
              <span className='input__label mb-2 block'>Name</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Name'
                name='firstName'
                value={formData1.firstName}
                onChange={handleInput1}
              />
              {formDataError1.firstName && <span className='error__msg'>{formDataError1.firstName}</span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Email</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Email'
                name='email'
                value={formData1.email}
                onChange={handleInput1}
              />
            </div>
            <div>
              <span className='input__label mb-2 block'>Mobile Number</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Payin Amount'
                name='Number'
                value={formData1.Number}
                onChange={handleInput1}
                maxLength={10}
              />
              {formDataError1.Number && <span className='error__msg'>{formDataError1.Number}</span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Budget</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Payin Amount'
                name='budget'
                value={formData1.budget}
                onChange={handleInput1}
                maxLength={10}
              />
            </div>
            <div>
              <span className='input__label mb-2 block'>Status</span>
              <div className='w-full flex justify-center'>
                <span
                  onClick={() =>
                    setFormData1((prev) => ({ ...prev, status: prev.status === 1 ? 0 : 1 }))
                  }
                  className={`px-4 py-2 rounded cursor-pointer text-white text-center w-full ${formData1.status === 0 ? "bg-green-600" : "bg-red-500"
                    }`}
                >
                  {formData1.status === 0 ? "Active" : "Inactive"}
                </span>
              </div>
            </div>
            <div className='grid place-content-center col-span-1'>
              <button className='popup__btn' type='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      <div className='flex justify-center mt-5'>
        <ReactPaginate
          breakLabel="..."
          breakClassName="text-white"
          nextLabel={<MdKeyboardDoubleArrowRight />}
          previousLabel={<MdKeyboardDoubleArrowLeft />}
          pageRangeDisplayed={2}
          marginPagesDisplayed={2}
          pageCount={totalPages}
          onPageChange={(selected) => setCurrentPage(selected.selected)}
          nextClassName="MdKeyboardDoubleArrowLeft__contest"
          previousClassName="MdKeyboardDoubleArrowLeft__contest"
          containerClassName="flex items-center gap-x-3"
          activeClassName="numPage__active"
          pageLinkClassName="pagination__link"
        />
      </div>
    </div>
  );

}

export default MarketingBudget