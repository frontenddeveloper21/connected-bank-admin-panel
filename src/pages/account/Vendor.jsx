import React, { useEffect, useState } from 'react'
import { AiOutlineClose, AiOutlineFilePdf } from 'react-icons/ai';
import { IoIosArrowDown } from 'react-icons/io';
import { PiMicrosoftExcelLogoLight } from 'react-icons/pi';
import { TbPackageExport } from 'react-icons/tb';

import { DatePicker } from "antd";
const { RangePicker } = DatePicker;
import styled from 'styled-components';
import Loader from '../../component/loader/loader';
import { IoCloseSharp } from 'react-icons/io5';
import Select from 'react-dropdown-select';
import { AxiosGet, AxiosPost, VendorList, VendorListAdd, VendorListUpdate } from '../../utilities/axios';
import { AppKeys } from '../../utilities/AppKeys';
import { useDispatch, useSelector } from 'react-redux';
import { AxiosError } from '../../utilities/SessionExpiry';
import { useNavigate } from 'react-router-dom';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { FiSearch } from 'react-icons/fi';
import { vectorData } from '../../features/AccountSlice';
import { BiEdit, BiEditAlt } from 'react-icons/bi';
import { Edit2Icon } from 'lucide-react';
import { CgEditFade } from 'react-icons/cg';
import dayjs from 'dayjs';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import { FaRupeeSign } from 'react-icons/fa';
import { gettelemetry } from '../../utilities/Api.config';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';

const Container = styled.div`
  padding: 40px;
  border-radius: 4px;
  max-width: 600px;
  margin: 40px auto;
`;

const Heading = styled.h2`
  text-align: center;
  font-size: 24px;
  margin-bottom: 20px;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 10px;
  font-weight: bold;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 16px;
  margin-bottom: 20px;
  border-radius: 4px;
`;

const Button = styled.button`
  padding: 12px 24px;
  border: none;
  border-radius: 4px;
  font-weight: bold;
  cursor: pointer;
  width: 100%;
  margin-top: 20px;
`;

const StyledDatePicker = styled(RangePicker)`
  && {
    padding: 7.5px 20px;
    border-radius: 4px;
  }  
`;
const Vendor = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [popup, setPopup] = useState(false);
  const [updatePopup, setUpdatePopup] = useState(false)
  const token = useSelector((state) => state.login?.login?.token);
  const VectorList = useSelector((state) => state.account?.vectorList);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 20;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [loader, setLoader] = useState(false);

  const toggleExportMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const handlePopup = () => {
    setPopup(!popup)
  }
  const handleUpdatePopup = (item = null) => {
    if (item) {
      setFormData1({
        id: item?.id,
        firstName: item?.name,
        Number: item?.balance,
        status: item?.status
      });
    } else {
      setFormData1({
        firstName: "",
        Number: "",
        id: "",
        status: 0
      });
    }
    setUpdatePopup(!updatePopup);
  };
  const [formData, setFormData] = useState({
    firstName: "",
    Number: "",
  })

  const [formDataError, setFormDataError] = useState({
    firstName: "",
    Number: "",
  })

  const [formData1, setFormData1] = useState({
    firstName: "",
    Number: "",
    id: "",
    status: ""  // default to 0 or 1 based on your logic
  });


  const [formDataError1, setFormDataError1] = useState({
    firstName: "",
    Number: "",
  })


  const handleSubmit = (e) => {
    e.preventDefault();
    console.log('Updated TDS Data:', formData);
    // Add API call here
    alert('TDS data updated successfully!');
  };

  const fetchManagerLeadList = async () => {
    const telemetryObj = await gettelemetry();

    const params = {
      page: currentPage, // 👈 convert 0-based to 1-based for backend
      size: itemsPerPage,
      Search: String(searchQuery) || "",
    };

    const queryString = new URLSearchParams(params).toString();
    const url = `?${queryString}`;
    console.log("new url", url);

    try {
      setLoader(true);

      const data = { telemetry: telemetryObj };

      const encryptedData = encryptLocal(JSON.stringify(data));
      const bodyData = { data: encryptedData };

      const response = await VendorList(url, token, navigate, bodyData); // token from outer scope
      console.log("response", response)
      let decryptData = decryptLocal(response?.data?.data);
      console.log("decrypt", decryptData)
      const userData = JSON.parse(decryptData);
      console.log("userdata", userData)
      const total = parseInt(userData?.totalCount) || 0;

      setTotalPages(Math.ceil(total / itemsPerPage));
      dispatch(vectorData(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    }
    finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchManagerLeadList(searchQuery);
    }
  }, [token, currentPage, searchQuery]);

  const handleInput = (e) => {
    const { name, value } = e.target

    const character = /^[a-zA-Z\s]*$/
    const number = /^(?!.*[<>;])[\d.]*$/
    const email = /^[^<>;]*$/

    const characterName = ["firstName"]
    const numberName = ["number"]
    const emailName = ["email"]

    if (characterName.includes(name)) {
      if (character.test(value)) {
        setFormData({ ...formData, [name]: value })
        setFormDataError({ ...formDataError, [name]: "" })
      }
    } else if (numberName.includes(name)) {
      if (number.test(value)) {
        setFormData({ ...formData, [name]: value })
        setFormDataError({ ...formDataError, [name]: "" })
      }
    } else if (emailName.includes(name)) {
      if (email.test(value)) {
        setFormData({ ...formData, [name]: value })
        setFormDataError({ ...formDataError, [name]: "" })
      }
    } else {
      setFormData({ ...formData, [name]: value })
      setFormDataError({ ...formDataError, [name]: "" })
    }

  }

  const handleClear = () => {
    setSearchQuery("");
    fetchManagerLeadList({ token, page: currentPage, search: searchQuery });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData1((prev) => ({ ...prev, [name]: value }));
  };

  const addVendor = async (e) => {
    e.preventDefault();

    // Reset previous errors
    setFormDataError({
      firstName: "",
      Number: "",
    });

    let isValid = true;

    // Name validation
    if (!formData.firstName.trim()) {
      setFormDataError((prev) => ({
        ...prev,
        firstName: "Name is required",
      }));
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData.firstName)) {
      setFormDataError((prev) => ({
        ...prev,
        firstName: "Only letters and spaces allowed",
      }));
      isValid = false;
    } else if (formData.firstName.trim().length < 3 || formData.firstName.trim().length > 25) {
      setFormDataError((prev) => ({
        ...prev,
        firstName: "Name must be 3 to 25 characters",
      }));
      isValid = false;
    }

    // Budget validation
    if (!formData.Number) {
      setFormDataError((prev) => ({
        ...prev,
        Number: "Budget is required",
      }));
      isValid = false;
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData.Number)) {
      setFormDataError((prev) => ({
        ...prev,
        Number: "Enter a valid number (max 2 decimals)",
      }));
      isValid = false;
    } else if (formData.Number.length > 10) {
      setFormDataError((prev) => ({
        ...prev,
        Number: "Budget must be under 10 digits",
      }));
      isValid = false;
    }

    if (!isValid) return;

    const data = {
      name: formData?.firstName,
      budget: formData?.Number,
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await VendorListAdd(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);

      if (userData?.status === "200") {
        setPopup(false);
        setFormData({ firstName: "", Number: "" }); // reset form
        await fetchManagerLeadList({ token });
        ToastSuccess("User added successfully");
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const { status, message, errors } = err.response.data;
        if (status === 401 || status === 500) {
          ToastError(message);
        } else if (status === 422) {
          setFormDataError({
            Number: errors?.budget ? errors?.budget[0] : "",
            firstName: errors?.name ? errors?.name[0] : "",
          });
          ToastError(message);
        }
      }
    }
  };

  const updateVendor = async (e) => {
    e.preventDefault();

    setFormDataError1({
      firstName: "",
      Number: "",
    });

    let isValid = true;

    // Validate Name
    if (!formData1.firstName.trim()) {
      setFormDataError1((prev) => ({
        ...prev,
        firstName: "Name is required",
      }));
      isValid = false;
    } else if (!/^[a-zA-Z\s]+$/.test(formData1.firstName)) {
      setFormDataError1((prev) => ({
        ...prev,
        firstName: "Only letters and spaces allowed",
      }));
      isValid = false;
    } else if (formData1.firstName.trim().length < 3 || formData1.firstName.trim().length > 25) {
      setFormDataError1((prev) => ({
        ...prev,
        firstName: "Name must be 3 to 25 characters",
      }));
      isValid = false;
    }

    // Validate Budget
    if (!formData1.Number) {
      setFormDataError1((prev) => ({
        ...prev,
        Number: "Budget is required",
      }));
      isValid = false;
    } else if (!/^\d+(\.\d{1,2})?$/.test(formData1.Number)) {
      setFormDataError1((prev) => ({
        ...prev,
        Number: "Enter a valid number (max 2 decimals)",
      }));
      isValid = false;
    } else if (formData1.Number.length > 10) {
      setFormDataError1((prev) => ({
        ...prev,
        Number: "Budget must be under 10 digits",
      }));
      isValid = false;
    }

    if (!isValid) return;

    const data = {
      id: formData1?.id,
      name: formData1?.firstName,
      budget: formData1?.Number,
      status: formData1.status
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await VendorListUpdate(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);

      if (userData?.status === "200") {
        handleUpdatePopup();
        await fetchManagerLeadList({ token });
        setFormData1({
          firstName: "",
          Number: "",
          id: "",
          status: 0
        });
        ToastSuccess(userData?.Msg);
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const { status, message, errors } = err.response.data;
        if (status === 401 || status === 500) {
          ToastError(message);
        } else if (status === 422) {
          setFormDataError1({
            Number: errors?.budget ? errors?.budget[0] : "",
            firstName: errors?.name ? errors?.name[0] : "",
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
  }

  return (
    <div>
      <div className='flex items-center justify-between'>
          {permission?.some((mod) => mod.module_id === 42 &&
            mod.permissions?.some((perm) => perm.permission_id === 166)) && (
              <div>
                <button onClick={handlePopup} className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] px-5 text-sm py-2 rounded-md '>Add Vendor</button>
              </div>)}
          <div className="search__container flex items-center justify-end px-4">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              type="search"
              placeholder="Search here..."
            />

            <button onClick={fetchManagerLeadList} style={{ color: "#0A84FF" }}>
              <FiSearch />
            </button>
          </div>
        </div>
      <div className='tableList__container'>
        <table className=''>
          <thead>
            <tr>
              <th>Vendor ID</th>
              <th>Name</th>
              <th>Created At</th>
              <th>Balance</th>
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
                        ) : VectorList?.length > 0 ? VectorList.map((item, index) => (
              <tr key={item?.id}>
                <td>{currentPage * itemsPerPage + (index + 1)}</td>
                <td>{item?.name}</td>
                <td>
                  {dayjs(item?.created_at).format('YYYY-MM-DD HH:mm:ss')}
                </td>
                <td><span className='flex items-center'><FaRupeeSign />{item?.balance}</span></td>
                <td>
                  {dayjs(item?.updated_at).format('YYYY-MM-DD HH:mm:ss')}
                </td>
                <td>
                  {item?.status === 1 ? (
                    <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">Active</span>
                  ) : (
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">Inactive</span>
                  )}
                </td>
                <td>
                  {permission?.some((mod) => mod.module_id === 42 &&
                    mod.permissions?.some((perm) => perm.permission_id === 167)) && (
                      <button onClick={() => handleUpdatePopup(item)} className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] text-lg p-1 rounded-sm '> <BiEditAlt /> </button>)}
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={`user__popupContainer flex justify-center ${popup ? "open" : ""} `}>
        <div className='user__popup bg-[#fff] px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Update Vendor</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
              <span> <IoCloseSharp className='close__icon' /> </span>
            </div>
          </div>
          <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={addVendor} autoComplete='off'>
            <div>
              <span className='input__label mb-2 block'> Name</span>
              <input className='popup__input px-4' placeholder='Enter Name' name='firstName' value={formData.firstName} onChange={handleInput} />
              {formDataError.firstName && <span className='error__msg'> {formDataError.firstName} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Budget</span>
              <input className='popup__input px-4' placeholder='Enter Budget' name='Number' value={formData.Number} onChange={handleInput} maxLength={10} />
              {formDataError.Number && <span className='error__msg'> {formDataError.Number} </span>}
            </div>
            <div className='grid place-content-center col-span-1'>
              <button className='popup__btn' type='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      <div className={`user__popupContainer flex justify-center ${updatePopup ? "open" : ""} `}>
        <div className='user__popup bg-[#fff] px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Add New User</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handleUpdatePopup}>
              <span> <IoCloseSharp className='close__icon' /> </span>
            </div>
          </div>
          <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={updateVendor} autoComplete='off'>
            <div>
              <span className='input__label mb-2 block'> Name</span>
              <input className='popup__input px-4' placeholder='Enter Name' name='firstName' value={formData1.firstName} onChange={handleChange} />
              {formDataError1.firstName && <span className='error__msg'> {formDataError1.firstName} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Budget</span>
              <input className='popup__input px-4' placeholder='Enter Phone Number' name='Number' value={formData1.Number} onChange={handleChange} maxLength={10} />
              {formDataError1.Number && <span className='error__msg'> {formDataError1.Number} </span>}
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
  )
}

export default Vendor