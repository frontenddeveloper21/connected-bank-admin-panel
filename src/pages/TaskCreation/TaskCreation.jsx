import React, { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { DatePicker, Switch } from 'antd';
import { BiPhoneCall } from 'react-icons/bi';
import { HiOutlineMail } from 'react-icons/hi';
import "../style/createPass.css"
import dayjs from 'dayjs';
import { FiSearch } from 'react-icons/fi';
import Select from 'react-dropdown-select';
import ReactPaginate from 'react-paginate';
import { MdKeyboardArrowDown, MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { IoCloseSharp } from 'react-icons/io5';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { AxiosError } from '../../utilities/SessionExpiry';
import { marketingAddTask, marketingTaskAssignUpdate, MarketingTaskList, marketingTaskStatusUpdate } from '../../utilities/axios';

import { taskListSuccess } from '../marketing/MarketingSlice';
import { gettelemetry } from '../../utilities/Api.config';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

const mainOptions = [
  { value: 1, label: "Open" },
  { value: 2, label: "Reopen" },
  { value: 3, label: "Close" }
];

const priorityOptions = [
  { value: 1, label: "High" },
  { value: 2, label: "Medium" },
  { value: 3, label: "Low" }
];

const statusOptions = [
  { value: "1", label: "Open" },
  { value: "2", label: "Reopen" },
  { value: "3", label: "Close" }
];

const TaskCreation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [loader, setLoader] = useState(false);
  const [popup, setPopup] = useState(false);
  const [priority, setPriority] = useState();
  const [managerOpenId, setManagerOpenId] = useState(null);
  const token = useSelector((state) => state.login?.login?.token);
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedManager, setSelectedManager] = useState(null);
  const [totalPages, setTotalPages] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedManagers, setSelectedManagers] = useState({});
  const [reopenPopup, setReopenPopup] = useState(false);
  const itemsPerPage = 10;
  const [rowStatus, setRowStatus] = useState({});
  const [remarks, setRemarks] = useState("");
  const [statusOpenId, setStatusOpenId] = useState(null);
  const [followPopup, setFollowPopup] = useState(false);
  const [selectedStatusValue, setSelectedStatusValue] = useState(null);
  const [mainSelection, setMainSelection] = useState(null);
  const [selectedLeadId, setSelectedLeadId] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);

//   const taskList = useSelector((state) => state.marketing?.taskList);
  const taskList = useSelector((state) => state.marketing?.taskList) || [];
  const userList = useSelector((state) => state.sales?.executiveList)|| [];

  const dropdownRefs = useRef({});
  const statusDropdownRefs = useRef({});

  useEffect(() => {
    const handleClickOutside = (event) => {
      const clickedInsideManager = Object.values(dropdownRefs.current).some(
        (ref) => ref && ref.contains(event.target)
      );

      const clickedInsideStatus = Object.values(statusDropdownRefs.current).some(
        (ref) => ref && ref.contains(event.target)
      );

      if (!clickedInsideManager) {
        setManagerOpenId(null);
      }

      if (!clickedInsideStatus) {
        setStatusOpenId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  useEffect(() => {
    const handleClickOutside = (event) => {
      const isClickInsideAny = Object.values(dropdownRefs.current).some(
        (ref) => ref && ref.contains(event.target)
      );
      if (!isClickInsideAny) {
        setManagerOpenId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: null,
    due_date: null
  });

const executives = useSelector((state) => state.sales?.executiveList) || [];
const accountManagerOptions = executives.map((item) => ({
  label: item.name,
  value: item.id,
}));


  const handleFollow = () => {
    setFollowPopup(!followPopup);
  };

  const handlePopup = () => {
    setPopup(!popup);
  };

  const [comPopup, setComPopup] = useState(false);

  const [isOpen, setIsOpen] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("Select Status");

  const options = ["Follow", "Completed", "In progress"];

  const fetchSupportTicketList = async () => {
    const telemetryObj = await gettelemetry(); // Should return an object

    const params = {
      page: currentPage,
      size: itemsPerPage,
      dept_id: 1,
    };

    if (mainSelection?.value !== undefined) {
      params.status = mainSelection.value;
    }

    const queryString = new URLSearchParams(params).toString();
    const url = `?${queryString}`;

    try {
      setLoader(true);

      // Send telemetry in body, not in URL
      const data = { telemetry: telemetryObj };

      const encryptedData = encryptLocal(JSON.stringify(data));
      const bodyData = { data: encryptedData };

      const response = await MarketingTaskList(url, token, navigate, bodyData);

      const decryptData = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log("User data:", userData);

      const total = parseInt(userData?.totalCount) || 0;
      setTotalPages(Math.ceil(total / itemsPerPage));
      dispatch(taskListSuccess(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };



  useEffect(() => {
    if (token) {
      fetchSupportTicketList();
    }
  }, [token, currentPage, searchQuery, selectedManager, mainSelection]);

  const updateStatus = async (id, status) => {
    const data = {
      id: id,
      status: status,
      remarks: "testing"
    };

    console.log(data);

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    console.log("Payload:", payload);

    try {
      const res = await SupportTaskStatusUpdate(payload, token, navigate);
      console.log(res);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log(userData);

      if (userData?.status === "200") {
        await fetchSupportTicketList({ token });
        ToastSuccess(userData?.Msg);
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      if (err.response && err.response.data) {
        const { status, message, errors } = err.response.data;
        ToastError(message);
      }
    }
  };

  const assignRole = async (e) => {
    e.preventDefault();

    const errors = {};

    const textOnlyRegex = /^[A-Za-z\s]{3,}$/;
    const textOnlyRege = /^[A-Za-z\s]{3,25}$/;

    if (!formData.title?.trim()) {
      errors.title = "Title is required.";
    } else if (!textOnlyRege.test(formData.title.trim())) {
      errors.title = "Title must be at least 3 letters and contain only alphabets.";
    }

    if (!formData.description?.trim()) {
      errors.description = "Description is required.";
    } else if (!textOnlyRegex.test(formData.description.trim())) {
      errors.description = "Description must be at least 3 letters and contain only alphabets.";
    }

    if (!priority) errors.priority = "Priority is required.";
    if (!selectedManager) errors.manager = "Assigned Manager is required.";
    if (!formData.due_date) errors.due_date = "Due Date is required.";

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      ToastError("Please fix validation errors before submitting.");
      return;
    }

    const data = {
      dept_id: 1,
      title: formData.title,
      description: formData.description,
      priority: priority?.value,
      assigned_to: selectedManager?.value,
      due_date: formData.due_date,
    };

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await marketingAddTask(payload, token, navigate);
      const decrypted = decryptLocal(res?.data?.data);
      const result = JSON.parse(decrypted);

      if (result?.status === "200") {
        setPopup(false);
        await fetchSupportTicketList({ token });
        ToastSuccess(result?.Msg);
        setFormData({ title: '', description: '', due_date: '' });
        setSelectedManager(null);
        setPriority(null);
        setFormErrors({});
      } else {
        ToastError(result?.data?.Err);
      }
    } catch (err) {
      ToastError("Something went wrong");
      console.error(err);
    }
  };


  const handleSubmit = async (id) => {
    const selectedManager = selectedManagers && selectedManagers[id];
    if (!selectedManager) {
      return;
    }

    const selectedOption = accountManagerOptions?.find(
      (item) => item?.value === selectedManager
    );

    const data = {
      id: id,
      assign_to: selectedOption?.value,
    };

    console.log(data);

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await marketingTaskAssignUpdate(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);
      console.log(userData);

      if (userData?.status === "200") {
        await fetchSupportTicketList({ token });
        ToastSuccess(userData?.Msg);
      } else {
        ToastError(userData?.data?.Err || "Something went wrong");
      }
    } catch (err) {
      console.error("Error updating lead manager:", err);
      ToastError("An unexpected error occurred.");
    }
  };

  const handleSelect = (label, value, id) => {
    setRowStatus((prev) => ({ ...prev, [id]: label }));
    setStatusOpenId(null);
    setSelectedLeadId(id);
    setSelectedStatusValue(value);

    if (label === "Open") {
      setFollowPopup(true);
      setComPopup(false);
      setReopenPopup(false);
    } else if (label === "Close") {
      setComPopup(true);
      setFollowPopup(false);
      setReopenPopup(false);
    } else {
      setFollowPopup(false);
      setComPopup(false);
      setReopenPopup(true);
    }
  };

  const handleCom = () => {
    setComPopup(!comPopup);
  };

  const handleReopen = () => {
    setReopenPopup(!reopenPopup);
  };

  const handleFollo = () => {
    setFollowPopup(!followPopup);
  };

  const handleReopenSubmit = (e) => {
    updateManager(e, selectedLeadId, "2", remarks);
  };

  const handleFollowSubmit = (e) => {
    updateManager(e, selectedLeadId, "1", remarks);
  };

  const handleCloseSubmit = (e) => {
    updateManager(e, selectedLeadId, "3", remarks);
  };

  const updateManager = async (e, id, value, remarksText) => {
    e.preventDefault();

    const data = {
      id: id,
      status: parseInt(value),
      remarks: remarksText,
    };

    console.log("Submitting updateManager with data:", data);

    const encryptedData = encryptLocal(JSON.stringify(data));
    const payload = { data: encryptedData };

    try {
      const res = await marketingTaskStatusUpdate(payload, token, navigate);
      const decryptData = decryptLocal(res?.data?.data);
      const userData = JSON.parse(decryptData);

      if (userData?.status === "200") {
        setFollowPopup(false);
        setComPopup(false);
        setReopenPopup(false);
        await fetchSupportTicketList({ token });
        ToastSuccess(userData?.Msg);
        setRemarks("");
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      console.error("Update manager failed:", err);
    }
  };

  return (
    <div>
      <div className='flex justify-between'>
        <div className='flex gap-3 items-center'>
          {permission?.some((mod) => mod.module_id === 35 &&
            mod.permissions?.some((perm) => perm.permission_id === 138)) && (
              <button className='add__btn px-4 py-2 ml-auto cursor-pointer' onClick={handlePopup}>Add Task</button>)}
          <Select
            options={mainOptions}
            value={mainSelection}
            onChange={(selected) => setMainSelection(selected[0])}
            placeholder="Choose Status"
          />
        </div>
        <div className="search__container flex items-center px-4">
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            type="search"
            placeholder="Search here..."
          />

          <button onClick={fetchSupportTicketList} style={{ color: "#0A84FF" }}>
            <FiSearch />
          </button>
        </div>
      </div>
      <div className='tableList__container'>
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>Title</th>
              <th>Description</th>
              <th>Priority</th>
              {/* <th>Connect</th> */}
              {/* <th>Source</th> */}
              <th>Status</th>
              <th>Task Assign</th>
              <th>Due Date</th>
            </tr>
          </thead>
          <tbody>
            {loader ? (
                            <tr className='py-10'>
                                <td colSpan="11" className="text-center">
                                    <LoaderWrapper isLoading={loader} />
                                </td>
                            </tr>
                        ) : taskList?.length > 0 ? taskList.map((item, index) => (
              <tr key={item?.id}>
                <td>{currentPage * itemsPerPage + (index + 1)}</td>
                <td>
                  {dayjs(item?.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </td>
                <td>{item?.title}</td>
                <td>{item?.description}</td>
                <td>
                  {item?.priority === 1 && <span className='text-green-700 font-semibold'>High</span>}
                  {item?.priority === 2 && <span className='text-amber-600 font-semibold'>Medium</span>}
                  {item?.priority === 3 && <span className='text-red-600 font-semibold'>Low</span>}
                </td>
                <td>
                  {permission?.some((mod) => mod.module_id === 35 &&
                    mod.permissions?.some((perm) => perm.permission_id === 139)) && (
                      <div className='flex items-center justify-center'>
                        <div ref={(el) => (statusDropdownRefs.current[item.id] = el)} className='relative'>
                          <div
                            className="cursor-pointer status__sales flex justify-between items-center px-4"
                            onClick={() => setStatusOpenId(statusOpenId === item.id ? null : item.id)}
                          >
                            <span className='text-sm'>
                              {rowStatus[item.id] || (
                                item?.status === 1 ? 'Open' :
                                  item?.status === 2 ? 'Reopen' :
                                    item?.status === 3 ? 'Close' :
                                      'Select Status'
                              )}
                            </span>
                            <MdKeyboardArrowDown className={`transition-transform ${statusOpenId === item.id ? 'rotate-180' : ''}`} />
                          </div>
                          {statusOpenId === item.id && (
                            <div className="absolute top-10 w-full status__salesCon bg-white shadow-md z-50">
                              {statusOptions.map((opt, i) => (
                                <div
                                  key={i}
                                  className="p-2 text-sm cursor-pointer hover:bg-gray-100"
                                  onClick={() => handleSelect(opt.label, opt.value, item.id)}
                                >
                                  {opt.label}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>)}
                </td>

                <td>

                  <div className="flex flex-col gap-2 items-center justify-center">
                    <div ref={(el) => (dropdownRefs.current[item.id] = el)} className="relative w-56">
                      <div
                        className="cursor-pointer flex justify-between items-center px-4 py-2 border border-[#afadad] rounded bg-white shadow-sm"
                        onClick={() =>
                          setManagerOpenId(managerOpenId === item.id ? null : item.id)
                        }
                      >
                        <span className="text-sm text-gray-700">
                          {
                            // Show the selected manager from dropdown, or fallback to assigned_to, or placeholder
                            accountManagerOptions.find(opt => opt.value === selectedManagers?.[item.id])
                              ?.label ||
                            userList?.find(u => u.id === parseInt(item?.assigned_to))?.name ||
                            'Select Report Manager'
                          }
                        </span>
                        <MdKeyboardArrowDown
                          className={`text-xl transition-transform ${managerOpenId === item.id ? "rotate-180" : ""
                            }`}
                        />
                      </div>

                      {managerOpenId === item.id && (
                        <div className="absolute top-full mt-1 w-full bg-white border border-[#afadad] rounded shadow-lg z-50 max-h-60 overflow-y-auto">
                          {accountManagerOptions.map((opt) => (
                            <div
                              key={opt.value}
                              className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-100 ${selectedManagers?.[item.id] === opt.value ? "bg-gray-100 font-medium" : ""
                                }`}
                              onClick={() => {
                                setSelectedManagers((prev) => ({
                                  ...prev,
                                  [item.id]: opt.value,
                                }));
                                setManagerOpenId(null); // 👈 This closes the dropdown
                              }}
                            >
                              {opt.label}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Show "Assign" button only if a manager is selected for this row */}
                    {/* {selectedManagers?.[item.id] && ( */}
                    {permission?.some((mod) => mod.module_id === 35 &&
                      mod.permissions?.some((perm) => perm.permission_id === 139)) && (
                        <button
                          className="ml-3 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition"
                          onClick={() => handleSubmit(item.id)}
                        >
                          Assign
                        </button>)}
                    {/* )} */}
                  </div>
                </td>
                <td>
                  {dayjs(item?.due_date).format('YYYY-MM-DD HH:mm:ss')}
                </td>
              </tr>)) : (
              <tr>
                <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Follow up Popup */}

      <div className={`popup__container ${followPopup ? "open" : ""} flex justify-center`}>
        <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
          <div className="flex items-center">
            <span className="add__departName block">Open Details</span>
            <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleFollow}>
              <span>
                <IoCloseSharp className="close__icon" />
              </span>
            </div>
          </div>
          <form onSubmit={handleFollowSubmit} className='mt-8'>
            <div className='mt-4'>
              <span className="input__label mb-2 block">Reason</span>
              <textarea
                placeholder="Enter Reason"
                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
              />
            </div>
            <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
          </form>
        </div>
      </div>

      <div className={`popup__container ${reopenPopup ? "open" : ""} flex justify-center`}>
        <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
          <div className="flex items-center">
            <span className="add__departName block">Reopen Details</span>
            <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleReopen}>
              <span>
                <IoCloseSharp className="close__icon" />
              </span>
            </div>
          </div>
          <form onSubmit={handleReopenSubmit} className='mt-8'>
            <div className='mt-4'>
              <span className="input__label mb-2 block">Reason</span>
              <textarea
                placeholder="Enter Reason"
                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
              />
            </div>
            <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
          </form>
        </div>
      </div>

      {/* Completed up Popup */}
      <div className={`popup__container ${comPopup ? "open" : ""} flex justify-center`}>
        <div className="popup__content w-3/5 lg:w-1/3 px-5 py-7">
          <div className="flex items-center">
            <span className="add__departName block">Close Details</span>
            <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={handleCom}>
              <span>
                <IoCloseSharp className="close__icon" />
              </span>
            </div>
          </div>
          <form onSubmit={handleCloseSubmit} className='mt-8'>
            <div className='mt-4'>
              <span className="input__label mb-2 block">Reason</span>
              <textarea
                placeholder="Enter Reason"
                className="w-full h-40 text-sm outline-none border text-[#000] p-4"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                required
              />
            </div>
            <button type="submit" className='mt-8 assign__btn w-full h-12'>Submit</button>
          </form>
        </div>
      </div>

      <div className={`popup__container ${popup ? "open" : ""} flex justify-center`}>
        <div className='popup__content w-3/5 lg:w-2/4 px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block pb-5'>Add Task</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
              <span> <IoCloseSharp className='close__icon' /> </span>
            </div>
          </div>
          <form className='flex flex-col gap-y-3' onSubmit={assignRole}>
            <div>
              <span className='input__label mb-2 block'>Title</span>
              <input
                className='popup__input px-4'
                placeholder='Enter Title'
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
              {formErrors.title && <p className="text-red-500 text-sm mt-1">{formErrors.title}</p>}
            </div>
            <div className="mt-4">
              <span className="input__label mb-2 block">Description</span>
              <textarea
                placeholder="Enter Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, description: e.target.value }))
                }
                className="text__area text-black p-4 w-full h-32 border border-gray-300 rounded focus:outline-none resize-none"
              ></textarea>
              {formErrors.description && <p className="text-red-500 text-sm mt-1">{formErrors.description}</p>}
            </div>

            <div>
              <span className='input__label block'>Priority</span>
              <Select
                className="select__option mt-3"
                options={priorityOptions}
                placeholder="Select Lead Role"
                onChange={(selected) => setPriority(selected[0])}
              />
              {formErrors.priority && <p className="text-red-500 text-sm mt-1">{formErrors.priority}</p>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Assign To</span>
              <Select
                placeholder="Select Manager"
                options={userList.map((lead) => ({
                  label: lead.name,
                  value: lead.id
                }))}
                value={selectedManager}
                onChange={(selected) => {
                  console.log("Selected option:", selected); // 🧪 Check what is selected
                  setSelectedManager(selected[0]);
                }}

              />
              {formErrors.manager && <p className="text-red-500 text-sm mt-1">{formErrors.manager}</p>}

            </div>
            <div>
              <span className="input__label mb-2 block">Choose Date</span>

              <DatePicker
                className="w-full h-10"
                showTime
                format="YYYY-MM-DD"
                value={formData.due_date ? dayjs(formData.due_date, "YYYY-MM-DD") : null}
                onChange={(date, dateString) =>
                  setFormData((prev) => ({
                    ...prev,
                    due_date: date ? dayjs(date).format("YYYY-MM-DD") : null,
                  }))
                }
              />
              {formErrors.due_date && <p className="text-red-500 text-sm mt-1">{formErrors.due_date}</p>}
            </div>
            <div className='mt-10'>
              <button type="submit" className='submit__btn w-full h-12'>Submit</button>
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

export default TaskCreation