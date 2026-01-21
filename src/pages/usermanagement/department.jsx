import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { gettelemetry } from '../../utilities/Api.config';
import { departmentListSuccess, moduleListSuccess } from './UserSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { addDepatment, addModules, updateDepartment, userDepartmentList, userModuleList } from '../../utilities/axios';
import { BiEditAlt, BiTrash } from 'react-icons/bi';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import Select from 'react-dropdown-select';
import { IoCloseSharp } from 'react-icons/io5';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { Trash } from 'lucide-react';
import { FiSearch } from 'react-icons/fi';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import LoaderWrapper from '../../component/loader/LoaderWrapper';
import "../style/popup.css"

const Department = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [mainSelection, setMainSelection] = useState(null);
  const [updatePopup, setUpdatePopup] = useState(false);
  const [loader, setLoader] = useState(false);
  const [formData, setFormData] = useState({ mid: '', role: null });
  const [formDataError, setFormDataError] = useState({});
  const itemsPerPage = 10;
  const token = useSelector((state) => state.login?.login?.token);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions); console.log("permission", permission)
  const modules = useSelector((state) => state.user?.departList);
  const filteredModules = modules?.filter(item => item?.status === "0" || item?.status === "1");
  const [popup, setPopup] = useState(false);
  const [formData1, setFormData1] = useState({
    depart_name: '',
    parent_id: '',
    id: '',
    status: 1
  });
  const [formDataError1, setFormDataError1] = useState({});
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchUsersDepartList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage,
      size: itemsPerPage,
      Search: String(searchQuery) || ''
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

      const response = await userDepartmentList(url, token, navigate, bodyData);
      console.log("module response", response)
      const decryptData = decryptLocal(response?.data?.data);

      const userData = JSON.parse(decryptData);
      console.log("module userdata", userData);
      dispatch(departmentListSuccess(userData?.data));
      const total = parseInt(userData?.totalCount) || 0;
      setTotalPages(Math.ceil(total / itemsPerPage));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchUsersDepartList();
    }
  }, [token, mainSelection, currentPage, searchQuery]);

  const handlePopup = () => {
    setPopup(!popup);
    setFormData({ mid: '', role: null });
    setFormDataError({});
  };

  const addDepartList = async (e) => {
    e.preventDefault();

    const errors = {};
    const nameRegex = /^[A-Za-z\s]{3,25}$/;

    if (!formData.mid) {
      errors.mid = 'Department name is required';
    } else if (!nameRegex.test(formData.mid)) {
      errors.mid = 'Only letters and spaces allowed (3–25 characters)';
    }

    if (Object.keys(errors).length > 0) {
      setFormDataError(errors);
      return;
    }

    try {
      const telemetryObj = await gettelemetry();
      const data = {
        name: formData.mid,
        telemetry: telemetryObj
      };

      console.log(data)
      const encryptedData = encryptLocal(JSON.stringify(data));
      const payload = { data: encryptedData };

      const res = await addDepatment(payload, token, navigate);
      console.log(res)
      const decrypted = decryptLocal(res?.data?.data);
      const result = JSON.parse(decrypted);
      console.log(result)

      if (result?.status === '200') {
        setPopup(false);
        ToastSuccess(result?.Msg);
        fetchUsersDepartList()
        setFormDataError({});
        // optionally refresh list here
      } else {
        ToastError(result?.data?.Err || 'Submission failed');
      }
    } catch (err) {
      ToastError('Something went wrong');
      console.error(err);
    }
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData1((prev) => ({ ...prev, [name]: value }));
  };

  const updateInvoice = async (e) => {
    e.preventDefault();

    const errors = {};
    const nameRegex = /^[A-Za-z\s]{3,25}$/;

    if (!formData1.depart_name) {
      errors.depart_name = 'Department name is required';
    } else if (!nameRegex.test(formData1.depart_name)) {
      errors.depart_name = 'Only letters and spaces allowed (3–25 characters)';
    }

    if (Object.keys(errors).length > 0) {
      setFormDataError1(errors);
      return;
    }
    const telemetryObj = await gettelemetry();
    const data = {
      id: String(selectedLead?.value || formData1?.id),
      name: formData1?.depart_name,
      status: String(formData1.status),
      telemetry: telemetryObj
    };

    console.log(data)

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateDepartment(payload, token, navigate);
      console.log(res)
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData)
      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        setUpdatePopup(false);
        setFormData1({ depart_name: '', status: 1 });
        fetchUsersDepartList();
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  const handleUpdatePopup = (item) => {
    setUpdatePopup(true);
    setSelectedLead({ value: item?.id, label: item?.module });
    setFormData1({
      id: item?.id,
      depart_name: item?.dept_name,
      status: item?.status
    });
  };


  const handleDelete = async (item) => {
    const telemetryObj = await gettelemetry();
    const data = {
      id: String(item?.id),
      name: item?.dept_name,
      status: "2",
      telemetry: telemetryObj
    };

    console.log(data);

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateDepartment(payload, token, navigate);
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData);

      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        fetchUsersDepartList();
      } else {
        ToastError(userData?.data?.Err || 'Failed to delete');
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };


  return (
    <div>
      <div className='flex items-center justify-between gap-3'>
        {/* {permission?.some((mod) => mod.module_id === 25 &&
          mod.permissions?.some((perm) => perm.permission_id === 98)) && ( */}
          <div><button className='add__btn px-4 py-3 ml-auto cursor-pointer' onClick={handlePopup}>
            Add Department
          </button></div>
        {/* )} */}
        <div className="search__container flex items-center px-4">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="search"
            placeholder="Search here..."
          />
          <button onClick={fetchUsersDepartList} style={{ color: "#0A84FF" }}>
            <FiSearch />
          </button>
        </div>
      </div>
      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Department</th>
              <th>Status</th>
              <th>Created At</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
              <tr className='py-10'>
                <td colSpan="11" className="text-center">
                  <LoaderWrapper isLoading={loader} />
                </td>
              </tr>
            ) : filteredModules?.length > 0 ? (
              filteredModules.map((item, index) => (
                <tr key={item?.id}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td>{item?.dept_name}</td>

                  <td>
                    {item?.status === "1" ? (
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">Active</span>
                    ) : (
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">Inactive</span>
                    )}
                  </td>
                  <td>
                    {dayjs(item?.created_at).format("DD-MM-YYYY hh:mm A")}
                  </td>

                  <td>
                    <div className='flex gap-3 items-center justify-center'>
                      {permission?.some((mod) => mod.module_id === 25 &&
                        mod.permissions?.some((perm) => perm.permission_id === 99)) && (
                      
                          <button onClick={() => handleUpdatePopup(item)} className="edit-tooltip-btn">
                        <BiEditAlt size={14} />
                        <span className="edit-tooltip">Edit</span>
                      </button>
                        )}
                      {permission?.some((mod) => mod.module_id === 25 &&
                        mod.permissions?.some((perm) => perm.permission_id === 100)) && (
                          <button
                            onClick={() => handleDelete(item)}
                            className="delete-tooltip-btn"
                          >
                            <BiTrash size={14} /> <span className="delete-tooltip">Delete</span>
                          </button>)}
                    </div>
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
      {/* Add Users Popup */}
      <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
        <div className='popup__content w-3/5 lg:w-1/3 px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Add Department</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
              <span><IoCloseSharp className='close__icon' /></span>
            </div>
          </div>

          <form onSubmit={addDepartList}>
            <div className='grid gap-3'>
              {/* MID input */}
              <div>
                <span className='input__label mt-8 mb-3 block'> Department</span>
                <input
                  className='popup__input px-4'
                  placeholder='Enter Department Name'
                  value={formData.mid}
                  onChange={(e) => setFormData({ ...formData, mid: e.target.value })}
                />
                {formDataError.mid && <span className="error__msg block mt-2">{formDataError.mid}</span>}
              </div>

            </div>

            <div className='mt-10'>
              <button type="submit" className='submit__btn w-full h-12'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      {/* Update Module Popup */}
      <div className={`user__popupContainer flex justify-center ${updatePopup ? "open" : ""}`}>
        <div className='user__popup bg-white px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Update Department</span>
            <div className='close__container flex justify-center items-center font-bold ml-auto cursor-pointer' onClick={() => setUpdatePopup(false)}>
              <IoCloseSharp className='close__icon' />
            </div>
          </div>

          <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={updateInvoice}>
            <div>
              <label className="input__label block mb-3">Department</label>
              <input
                className='popup__input px-4 mt-2'
                name='depart_name'
                placeholder='Enter Department Name'
                value={formData1.depart_name}
                onChange={handleInputChange}
              />
              {formDataError1.depart_name && <span className='error__msg pt-2 block'>{formDataError1.depart_name}</span>}
            </div>

            {/* <div>
              <label className="input__label mb-2 block">Status</label>
              <div
                onClick={() => setFormData1(prev => ({ ...prev, status: prev.status === 1 ? 0 : 1 }))}
                className={`px-4 py-2 rounded cursor-pointer text-white text-center w-full ${formData1.status === 0 ? "bg-green-600" : "bg-red-500"
                  }`}
              >
                {formData1.status === 0 ? "Active" : "Inactive"}
              </div>
            </div> */}

            <div className='grid place-content-center mt-5'>
              <button className='popup__btn w-full' type='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      {/* Pagination */}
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

export default Department