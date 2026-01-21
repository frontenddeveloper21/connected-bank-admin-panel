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
import { AxiosGet, AxiosPost, TDSList, TDSListAdd, TDSListUpdate, VendorList, VendorListAdd, VendorListUpdate } from '../../utilities/axios';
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
import { ToastError, ToastSuccess } from '../../utilities/toast';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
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
const TDS = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [popup, setPopup] = useState(false);
  const [updatePopup, setUpdatePopup] = useState(false)
  const token = useSelector((state) => state.login?.login?.token);
  const VectorList = useSelector((state) => state.account?.vectorList);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [loader, setLoader] = useState(false);
  const legerList = useSelector((state) => state.account?.leger);
  const [selectedLeger, setSelectedLeger] = useState(null);

  const toggleExportMenu = () => {
    setIsOpen((prev) => !prev);
  };

  const options = legerList.map((item) => ({
    label: item.name,
    value: item.id,
  }));


  const handlePopup = () => {
    setPopup(!popup)
  }
  const handleUpdatePopup = (item = null) => {
    if (item) {
      setFormData1({
        id: item?.id,
        Number: item?.payout,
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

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
      search: String(searchQuery) || "",
    };

    const queryString = new URLSearchParams(params).toString();
    const url = `?${queryString}`;
    console.log("new url", url);

    try {
      setLoader(true);

      const data = { telemetry: telemetryObj };

      const encryptedData = encryptLocal(JSON.stringify(data));
      const bodyData = { data: encryptedData };

      const response = await TDSList(url, token, navigate, bodyData); // token from outer scope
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
  }, [token, currentPage]);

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

  const addTds = async (e) => {
    e.preventDefault();

    // Reset previous errors
    setFormDataError({
      firstName: "",
      Number: ""
    });

    let isValid = true;

    // Validation
    if (!selectedLeger || !selectedLeger.value) {
      ToastError("Please select a vendor.");
      isValid = false;
    }

    if (!formData.Number) {
      setFormDataError((prev) => ({ ...prev, Number: "Payout is required" }));
      isValid = false;
    } else if (!/^[\d.]+$/.test(formData.Number)) {
      setFormDataError((prev) => ({ ...prev, Number: "Enter a valid number" }));
      isValid = false;
    } else if (formData.Number.length > 10) {
      setFormDataError((prev) => ({ ...prev, Number: "Payout should not exceed 10 digits" }));
      isValid = false;
    }

    if (!isValid) return;

    // Prepare payload
    const data = {
      leger_id: selectedLeger?.value || "",
      payout: formData?.Number,
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await TDSListAdd(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);

      if (userData?.status === "200") {
        setPopup(false);
        setFormData({ firstName: "", Number: "" });
        setSelectedLeger(null);
        await fetchManagerLeadList({ token });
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
          setFormDataError({
            Number: errors?.payout ? errors?.payout[0] : ""
          });
          ToastError(message);
        }
      }
    }
  };


  const updateVendor = async (e) => {
    e.preventDefault();
    // const updatedStatus = formData1?.status === 1 ? 0 : 1;
    setFormDataError1({
      firstName: "",
      Number: ""
    });

    let isValid = true;

    // Payout validation
    if (!formData1.Number) {
      setFormDataError1((prev) => ({ ...prev, Number: "Payout is required" }));
      isValid = false;
    } else if (!/^[\d.]+$/.test(formData1.Number)) {
      setFormDataError1((prev) => ({ ...prev, Number: "Enter a valid payout amount" }));
      isValid = false;
    } else if (formData1.Number.length > 10) {
      setFormDataError1((prev) => ({ ...prev, Number: "Payout should not exceed 10 digits" }));
      isValid = false;
    }

    if (formData1.status !== 0 && formData1.status !== 1) {
      ToastError("Invalid status selected.");
      isValid = false;
    }

    if (!isValid) return;
    const data = {
      id: formData1?.id,
      payout: formData1?.Number,
      status: String(formData1.status)
    };

    console.log(data)

    const encryptedData = encryptLocal(JSON.stringify(data));

    const payload = {
      data: encryptedData
    };

    console.log("Payload:", payload);

    try {
      const res = await TDSListUpdate(payload, token, navigate);
      console.log(res)
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log(userData)

      if (userData?.status === "200") {
        handleUpdatePopup()
        await fetchManagerLeadList({ token });
        setFormData1({
          firstName: "",
          Number: ""
        })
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
            emailId: errors?.email ? errors?.email[0] : "",
            phoneNumber: errors?.mobile ? errors?.mobile[0] : ""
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
            {permission?.some((mod) => mod.module_id === 41 &&
              mod.permissions?.some((perm) => perm.permission_id === 162)) && (
                <div>
                  <button onClick={handlePopup} className='bg-[#0A84FF] cursor-pointer text-[#FFF] border border-[#0A84FF] px-5 text-sm py-2 rounded-md '>Add TDS</button>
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
                <th>S.No</th>
                <th>Name</th>
                <th>Created At</th>
                <th>Payin</th>
                <th>Payout</th>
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
                  <td>${item?.payin}</td>
                  <td>${item?.payout}</td>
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
                    {permission?.some((mod) => mod.module_id === 41 &&
                      mod.permissions?.some((perm) => perm.permission_id === 163)) && (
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
              <span className='add__departName block'>Add TDS</span>
              <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
                <span> <IoCloseSharp className='close__icon' /> </span>
              </div>
            </div>
            <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={addTds} autoComplete='off'>
              <div>
                <label className="block input__label mb-1">Select Vendor</label>
                <Select
                  options={options}
                  value={selectedLeger} // ✅ CORRECT
                  onChange={(value) => setSelectedLeger(value[0])} // react-dropdown-select returns an array
                  placeholder="Choose a vendor"
                />
              </div>
              <div>
                <span className='input__label mb-2 block'>Payout</span>
                <input className='popup__input px-4' placeholder='Enter Payout Amount' name='Number' value={formData.Number} onChange={handleInput} maxLength={10} />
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
              <span className='add__departName block'>Update TDS</span>
              <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handleUpdatePopup}>
                <span> <IoCloseSharp className='close__icon' /> </span>
              </div>
            </div>
            <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={updateVendor} autoComplete='off'>
              <div>
                <span className='input__label mb-2 block'>Payout</span>
                <input className='popup__input px-4' placeholder='Enter Payout Amount' name='Number' value={formData1.Number} onChange={handleInput1} maxLength={10} />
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

export default TDS