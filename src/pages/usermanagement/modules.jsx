import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { gettelemetry } from '../../utilities/Api.config';
import { moduleListSuccess } from './UserSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { addModules, userModuleList, InvoiceListUpdate, updateModules } from '../../utilities/axios';
import { BiEditAlt, BiTrash } from 'react-icons/bi';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import Select from 'react-select';
import { IoCloseSharp } from 'react-icons/io5';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { FiSearch } from 'react-icons/fi';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

const Modules = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;
  const [searchQuery, setSearchQuery] = useState('');
  const [mainSelection, setMainSelection] = useState(null);
  const [popup, setPopup] = useState(false);
  const [updatePopup, setUpdatePopup] = useState(false);
  const [loader, setLoader] = useState(false);
  const [moduleData, setModuleData] = useState([]);

  const token = useSelector((state) => state.login?.login?.token);
  const modules = useSelector((state) => state.user?.moduleListing);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const filteredModules = modules?.filter(item => item?.status === "0" || item?.status === "1");

  const [formData, setFormData] = useState({ module_name: '', role: null });
  const [formDataError, setFormDataError] = useState({});
  const [formData1, setFormData1] = useState({
    module_name: '',
    parent_id: '',
    id: '',
    status: 1
  });
  const [formDataError1, setFormDataError1] = useState({});
  const [selectedLead, setSelectedLead] = useState(null);

  const fetchModuleList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage,
      size: itemsPerPage,
      search: String(searchQuery) || ''
    };

    console.log(params)

    if (mainSelection?.value !== undefined) {
      params.status = mainSelection.value;
    }

    const queryString = new URLSearchParams(params).toString();
    const url = `?${queryString}`;

    try {
      setLoader(true);
      const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));
      const response = await userModuleList(url, token, navigate, { data: encryptedData });
      console.log(response)
      const decrypted = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decrypted);
      console.log("module userData", userData)
      dispatch(moduleListSuccess(userData?.data));
      const total = parseInt(userData?.totalCount) || 0;
      setTotalPages(Math.ceil(total / itemsPerPage));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    setCurrentPage(0);
  }, [mainSelection, searchQuery]);

  useEffect(() => {
    if (token) fetchModuleList();
  }, [token, mainSelection, currentPage, searchQuery]);

  useEffect(() => {
    fetchModuledatas()
  }, []);

  const handlePopup = () => {
    setPopup(!popup);
    setFormData({ module_name: '', role: null });
    setFormDataError({});
  };

  const handleUpdatePopup = (item) => {
    const currentModule = moduleData.find(
      m => String(m.id) === String(item.id)
    );
    console.log("CURRENT MODULE FROM MODULE DATA:", currentModule);
    const selectedParent = moduleData.find(
      m => String(m.id) === String(currentModule?.parent_id)
    );
    console.log("SELECTED PARENT:", selectedParent);
    setUpdatePopup(true);
    setSelectedLead({ value: item?.id, label: item?.module });
    setFormData1({
      id: item?.id,
      module_name: item?.module,
      parent_id: selectedParent
        ? { value: selectedParent.id, label: selectedParent.module }
        : null,
      status: item?.status
    });
  };

  const assignRole = async (e) => {
    e.preventDefault();

    const errors = {};
    if (!formData.module_name) {
      errors.module_name = 'Module name is required';
    } else if (formData.module_name.length < 3 || formData.module_name.length > 25) {
      errors.module_name = 'Module name must be between 3 and 25 characters';
    }
    // if (!formData.role) errors.role = 'Parent module is required';
    if (Object.keys(errors).length > 0) return setFormDataError(errors);

    try {
      const telemetryObj = await gettelemetry();
      const data = {
        module_name: formData.module_name,
        parent_id: String(formData.role || ""),
        telemetry: telemetryObj
      };
      console.log("add module", data)
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await addModules(payload, token, navigate);
      const result = JSON.parse(decryptLocal(res?.data?.data));

      if (result?.status === '200') {
        ToastSuccess(result?.Msg);
        setPopup(false);
        fetchModuleList();
      } else {
        ToastError(result?.data?.Err || 'Submission failed');
      }
    } catch {
      ToastError('Something went wrong');
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData1((prev) => ({ ...prev, [name]: value }));
  };

  const updateInvoice = async (e) => {
    e.preventDefault();

    const errors = {};
    if (!formData1.module_name) {
      errors.module_name = 'Module name is required';
    } else if (formData1.module_name.length < 3 || formData1.module_name.length > 25) {
      errors.module_name = 'Module name must be between 3 and 25 characters';
    }

    if (Object.keys(errors).length > 0) return setFormDataError1(errors);

    const data = {
      id: String(selectedLead?.value || formData1?.id),
      module_name: formData1?.module_name,
      parent_id: formData1?.parent_id || '',
      status: String(formData1.status)
    };

    console.log(data)

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateModules(payload, token, navigate);
      console.log(res)
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData)
      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        setUpdatePopup(false);
        setFormData1({ module_name: '', parent_id: '', status: 1 });
        fetchModuleList();
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  const handleDelete = async (item) => {
    const telemetryObj = await gettelemetry();
    const data = {
      id: String(item?.id),
      module_name: item?.module,
      parent_id: item?.parent_id || '',
      status: "2",
      telemetry: telemetryObj
    };

    console.log(data);

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateModules(payload, token, navigate);
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData);

      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        fetchModuleList();
      } else {
        ToastError(userData?.data?.Err || 'Failed to delete');
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  const fetchModuledatas = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      page: currentPage,
    };

    if (mainSelection?.value !== undefined) {
      params.status = mainSelection.value;
    }

    const queryString = new URLSearchParams(params).toString();
    const url = `?${queryString}`;

    try {
      const encryptedData = encryptLocal(JSON.stringify({ telemetry: telemetryObj }));
      const response = await userModuleList(url, token, navigate, { data: encryptedData });
      console.log(response)
      const decrypted = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decrypted);
      console.log("module userData", userData)
      setModuleData(Object.values(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
    }
  };

  return (
    <div>
      <div className='flex items-center justify-between gap-3'>
        <div>
          {permission?.some((mod) => mod.module_id === 4 &&
            mod.permissions?.some((perm) => perm.permission_id === 14)) && (
          <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={handlePopup}>
            Add Module
          </button>
          )}
        </div>
        <div className="search__container flex items-center px-4">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="search"
            placeholder="Search here..."
          />
          <button onClick={fetchModuleList} style={{ color: "#0A84FF" }}>
            <FiSearch />
          </button>
        </div>
      </div>

      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Module</th>
              <th>Status</th>
              <th>Created At</th>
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
            ) : filteredModules?.length > 1 ? (
              filteredModules.map((item, index) => (
                <tr key={item?.id}>
                  <td>{currentPage * itemsPerPage + (index + 1)}</td>
                  <td>{item?.module}</td>
                  <td>
                    {item?.status === "1" ? (
                      <span className="bg-green-100 text-green-700 px-2 py-1 rounded text-sm font-medium">Active</span>
                    ) : (
                      <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-sm font-medium">Inactive</span>
                    )}
                  </td>
                  <td>{dayjs(item?.created_at).format("DD-MM-YYYY hh:mm A")}</td>
                  <td>
                    <div className='flex gap-3 justify-center'>
                      {permission?.some((mod) => mod.module_id === 4 &&
                        mod.permissions?.some((perm) => perm.permission_id === 15)) && (
                          <button
                            onClick={() => handleUpdatePopup(item)}
                            className="edit-tooltip-btn"
                          >
                            <BiEditAlt size={14} /> <span className="edit-tooltip">Edit</span>
                          </button>)}
                      {permission?.some((mod) => mod.module_id === 4 &&
                        mod.permissions?.some((perm) => perm.permission_id === 16)) && (
                          <button
                            onClick={() => handleDelete(item)}
                            className="delete-tooltip-btn"
                          > <BiTrash size={14} /> <span className="delete-tooltip">Delete</span>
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

      {/* Add Module Popup */}
      <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
        <div className='popup__content w-3/5 lg:w-1/3 px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName mb-5 block'>Add Module</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
              <IoCloseSharp className='close__icon' />
            </div>
          </div>

          <form onSubmit={assignRole}>
            <div className='grid gap-3'>
              <div>
                <span className='input__label mb-2 block'>Module Name</span>
                <input
                  className='popup__input px-4'
                  placeholder='Enter Module Name'
                  value={formData.module_name}
                  onChange={(e) => setFormData({ ...formData, module_name: e.target.value })}
                />
                {formDataError.module_name && <p className="text-red-600 text-sm mt-1">{formDataError.module_name}</p>}
              </div>

              <div>
                <span className='input__label block'>Select Parent Module</span>
                <Select
                  className="select__option px-[6px] h-[45px] mt-3"
                  options={(moduleData || []).map((item) => ({ value: item.id, label: item.module }))}
                  placeholder="Select Parent"
                  onChange={(selected) => {
                    console.log("Selected Role:", selected?.value);
                    setFormData({ ...formData, role: selected?.value });
                  }}
                />
                {formDataError.role && <p className="text-red-500 text-xs mt-1">{formDataError.role}</p>}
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
            <span className='add__departName block'>Update Module</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={() => setUpdatePopup(false)}>
              <IoCloseSharp className='close__icon' />
            </div>
          </div>

          <form className='grid gap-x-3 gap-y-5 mt-10' onSubmit={updateInvoice}>
            <div>
              <label className="input__label">Module Name</label>
              <input
                className='popup__input mt-2 px-4'
                name='module_name'
                placeholder='Enter Module Name'
                value={formData1.module_name}
                onChange={handleInputChange}
              />
              {formDataError1.module_name && <span className='error__msg'>{formDataError1.module_name}</span>}
            </div>

            <div>
              <label className="input__label mb-2">Select Parent Module</label>
              {/* <Select
                className="select__option h-[45px] text-sm mt-3"
                options={(modules || []).map((item) => ({ value: item.id, label: item.module }))}
                placeholder="Select Parent"
                onChange={(selected) => setFormData1({ ...formData1, parent_id: selected[0] })}
              /> */}

              <Select
                className="select__option h-[45px] text-sm mt-3"
                options={(moduleData || []).map((item) => ({
                  value: item.id,
                  label: item.module
                }))}
                placeholder="Select Parent"
                value={formData1.parent_id}
                onChange={(selected) => {
                  console.log("SELECT ONCHANGE:", selected);
                  setFormData1({ ...formData1, parent_id: selected });
                }}
              />
              {formDataError1.parent_id && <span className='error__msg'>{formDataError1.parent_id}</span>}
            </div>

            <div>
              <label className="input__label mb-2 block">Status</label>
              <div
                onClick={() => setFormData1(prev => ({ ...prev, status: prev.status === 1 ? 0 : 1 }))}
                className={`px-4 py-2 rounded cursor-pointer text-white text-center w-full ${formData1.status === 0 ? "bg-green-600" : "bg-red-500"
                  }`}
              >
                {formData1.status === 0 ? "Active" : "Inactive"}
              </div>
            </div>

            <div className='flex justify-center'>
              <button className='popup__btn w-full' type='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      {/* Pagination */}
      <div className='flex justify-center mt-5'>
        <ReactPaginate
          breakLabel="..."
          breakClassName=""
          nextLabel={<MdKeyboardDoubleArrowRight />}
          previousLabel={<MdKeyboardDoubleArrowLeft />}
          pageRangeDisplayed={2}
          marginPagesDisplayed={2}
          pageCount={totalPages}
          forcePage={currentPage}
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
};

export default Modules;
