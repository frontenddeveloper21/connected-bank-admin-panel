import React, { useEffect, useMemo, useState } from 'react'
import "../../style/style.css"
import "../../style/popup.css"
import "../../index.css"


// React icon
import { IoSearch } from "react-icons/io5";
import { GoDotFill } from "react-icons/go";
import { IoCloseSharp } from "react-icons/io5";

// Select library
import Select from 'react-select';

import { useDispatch, useSelector } from 'react-redux';
import { addUserApi, AxiosPost, RoleList, updateUserList, updateUserStatus, userDepartmentList, userManageUserList } from '../../utilities/axios';
import { AppKeys } from '../../utilities/AppKeys';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { roleListData, userListData } from '../../features/userManageSlice';

// ANTD library
import { Switch } from "antd";
import { gettelemetry } from '../../utilities/Api.config';
import { departmentListSuccess, selectedSuccess, selectListSuccess, userListSuccess } from './UserSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { FiEdit, FiSearch } from 'react-icons/fi';
import { BiTrash } from 'react-icons/bi';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';
import LoaderWrapper from '../../component/loader/LoaderWrapper';

const UserList = () => {

  const dispatch = useDispatch()

  const [popup, setPopup] = useState(false)

  const handlePopup = () => {
    setPopup(!popup)
  }
  const navigate = useNavigate();
  const login = useSelector((state) => state.login?.login?.tree)

  const departmentPermissions = login?.find(mod => mod.module === "UserManagemant")
    ?.children?.find(child => child.module === "Department")?.permissions || [];

  const departmentList = useSelector((state) => state?.user?.departList)
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const roleListt = useSelector((state) => state.user?.selectList)
  const reportList = useSelector((state) => state.user?.selectedList)
  const userList = useSelector((state) => state.user?.userList)
  const filteredModules = userList?.filter(item => item?.status === 0 || item?.status === 1);
  const token = useSelector((state) => state.login?.login?.token);
  const dep_id = useSelector((state) => state.login?.login?.UserDetails?.dept_id);
  const UserDetails = useSelector((state) => state.login?.login?.UserDetails);
  // console.log("admin department", (UserDetailsDeptName === departmentList?.id)departmentList?.dept_name)
  useEffect(() => {
    if (UserDetails?.dept_id && departmentList?.length > 0) {
      const userDept = departmentList.find(
        (dept) => dept.id === UserDetails.dept_id
      );
      console.log("Admin department:", userDept?.dept_name);
    }
  }, [UserDetails, departmentList]);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [selectedReport, setSelectedReport] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [errors, setErrors] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [mainSelection, setMainSelection] = useState(null);
  const [loader, setLoader] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const itemsPerPage = 10;

  // const filteredRoles = roleList.filter((role) => role.dept_id === String(selectedDepartment));


  const fetchUsersDepartList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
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

      const response = await userDepartmentList(url, token, navigate, bodyData);
      console.log("module response", response)
      const decryptData = decryptLocal(response?.data?.data);

      const userData = JSON.parse(decryptData);
      console.log("module userdata", userData);
      dispatch(departmentListSuccess(userData?.data));

    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };


  // const fetchUsersList = async () => {
  //   try {
  //     const data = {};
  //     const encrypted = encyrpt(JSON.stringify(data));
  //     const payload = { data: encrypted };
  //     const response = await userManageUserList(data, token, navigate);
  //     console.log("user response", response);

  //     const encryptedData = response?.data?.data;

  //     if (!encryptedData) {
  //       console.error("Encrypted data is missing.");
  //       return;
  //     }

  //     const decryptData = decrypt(encryptedData);

  //     const userData = JSON.parse(decryptData);
  //     console.log("user userdata", userData);

  //     dispatch(userListSuccess(userData?.data));
  //   } catch (error) {
  //     AxiosError(navigate, error);
  //   } finally {
  //     // setLoader(false);
  //   }
  // };

  const fetchUsersList = async () => {
    const telemetryObj = await gettelemetry();

    try {
      setLoader(true);

      const params = {
        page: currentPage,
        size: itemsPerPage,
        Search: String(searchQuery) || '',
        ...(dep_id !== "1" && { dept_id: dep_id }) // only add dept_id if not 1
      };

      const queryString = new URLSearchParams(
        Object.entries(params).reduce((acc, [key, val]) => {
          acc[key] = String(val);
          return acc;
        }, {})
      ).toString();

      const url = `?${queryString}`;
      console.log("Query Params:", params);

      const encryptedData = encryptLocal(
        JSON.stringify({
          // telemetry: telemetryObj,
          // filters: {
          //   search: searchQuery,
          //   ...(dep_id !== 1 && { dept_id: dep_id })
          // }
        })
      );
      const bodyData = { data: encryptedData };

      const response = await userManageUserList(url, token, navigate, bodyData);
      const decryptData = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decryptData);

      console.log("userData", userData);

      const total = parseInt(userData?.totalCount) || 0;
      setTotalPages(Math.ceil(total / itemsPerPage));
      dispatch(userListSuccess(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };



  const fetchUsersRoleList = async (deptId) => {
    try {
      // setLoader(true);
      const data = { dept_id: deptId };

      const encryptedData = encryptLocal(JSON.stringify(data));
      const url = { data: encryptedData };

      const response = await RoleList(url, token, navigate);
      console.log("role list response", response);

      const decryptData = decryptLocal(response?.data?.data);
      const userData = JSON.parse(decryptData);

      console.log("role list userdata", userData);
      dispatch(selectListSuccess(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      // setLoader(false);
    }
  };

  const fetchSelectList = async (deptId, roleId = "") => {
    try {
      const data = {
        dept_id: deptId?.value,
        role_id: roleId, // 👈 now this will be dynamic
      };
      console.log(data)
      const encryptedData = encryptLocal(JSON.stringify(data));
      const url = { data: encryptedData };

      const response = await RoleList(url, token, navigate);
      console.log("role list response", response);

      const decryptData = decryptLocal(response?.data?.data);
      console.log(" report by decrypt", decryptData)
      const userData = JSON.parse(decryptData);

      console.log("report by userdata", userData);
      dispatch(selectedSuccess(userData?.data));
    } catch (error) {
      AxiosError(navigate, error);
    }
  };

  const updateUser = async (id, status) => {
    try {
      const data = {
        id: id,
        status: status, // if your backend expects string
      };
      console.log(data)
      const encrypted = encryptLocal(JSON.stringify(data));
      const payload = { data: encrypted };

      const response = await updateUserStatus(payload, token, navigate);
      console.log("user response", response);

      const encryptedData = response?.data?.data;
      if (!encryptedData) {
        console.error("Encrypted data is missing.");
        return;
      }

      const decryptData = decryptLocal(encryptedData);
      const userData = JSON.parse(decryptData);
      console.log("user userdata", userData);
      if (userData?.Status === "200") {
        fetchUsersList()
        ToastSuccess(userData?.msg)

      }

    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      // setLoader(false);
    }
  };

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    password: "",
    emailId: "",
    depart: "",
    role: ""
  })

  const [formDataError, setFormDataError] = useState({
    firstName: "",
    lastName: "",
    password: "",
    emailId: "",
    depart: "",
    role: ""
  })

  const handleInput = (e) => {
    const { name, value } = e.target

    const character = /^[a-zA-Z\s]*$/
    const number = /^(?!.*[<>;])[\d.]*$/
    const email = /^[^<>;]*$/

    const characterName = ["firstName", "lastName"]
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

  const validateInput = () => {
    let valid = true
    const newError = {}

    if (!formData.firstName) {
      valid = false
      newError.firstName = "First Name is required"
    } else if (formData.firstName.length < 3) {
      valid = false
      newError.firstName = "Minimum Enter 3 letters are required"
    } else if (formData.firstName.length > 25) {
      valid = false
      newError.firstName = "Maximum Enter 25 letters are required"
    }

    if (!formData.lastName) {
      valid = false
      newError.lastName = "Last Name is required"
    } else if (formData.lastName.length < 1) {
      valid = false
      newError.lastName = "Minimum Enter 1 letters are required"
    } else if (formData.lastName.length > 25) {
      valid = false
      newError.lastName = "Maximum Enter 25 letters are required"
    }

    if (!formData.password) {
      valid = false
      newError.password = "Password is required"
    } else if (formData.password.length < 10) {
      valid = false
      newError.password = "Minimum 10 numbers required"
    }

    if (!formData.emailId) {
      valid = false
      newError.emailId = "Email Address is required"
    } else if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(formData.emailId)) {
      valid = false
      newError.emailId = "Invalid Email Address"
    }

    if (!selectedDepartment) {
      valid = false;
      newError.depart = "Please select a department";
    }

    if (!selectedRole) {
      valid = false;
      newError.role = "Please select a role";
    }

    setFormDataError(newError)
    return valid
  }

  const addUser = async (e) => {
    e.preventDefault()

    // if (!validateInput()) {
    //   return
    // }

    const data = {
      first_name: formData.firstName,
      last_name: formData.lastName,
      email: formData.emailId,
      password: formData.password,
      // mobile: formData.password,
      dept_id: String(selectedDepartment?.value),
      role_id: String(selectedRole),
      report_by: String(selectedReport),
    }
    console.log(data);

    const payload = {
      data: encryptLocal(JSON.stringify(data))
    }
    console.log(payload);

    try {
      const res = await addUserApi(payload, token, navigate);
      console.log
      let decryptData = decryptLocal(res?.data?.data)
      console.log(decryptData);
      const userData = JSON.parse(decryptData)
      console.log(userData);

      if (userData?.Status === "200") {
        ToastSuccess(userData?.msg)
        setPopup(false)
        fetchUsersList()
      }
    } catch (err) {
      console.log(err);

      if (err.response && err.response.data) {
        const { statuscode, message, errors } = err.response.data;

        if (statuscode === 401) {
          ToastError(message);
        } else if (statuscode === 422) {
          setFormDataError((error) => ({
            emailId: errors?.email ? errors?.email[0] : "",
            password: errors?.mobile ? errors?.mobile[0] : ""
          }))
          ToastError(message);
        } else if (statuscode === 500) {
          ToastError(message);
        }
      }

    } finally { }
  }

  useEffect(() => {
    fetchUsersList()
  }, [currentPage, searchQuery])

  const parsedRoles = [];

  if (roleListt?.length > 0) {
    try {
      const rawIds = roleListt[0]?.Role_Ids;
      const rawNames = roleListt[0]?.Role_names;

      if (rawIds && rawNames) {
        const ids = rawIds.replace(/[\[\]\s]/g, '').split(','); // → ['1','3']
        const names = rawNames
          .replace(/[\[\]]/g, '') // remove brackets
          .split(',')             // split by comma
          .map(name => name.trim().replace(/^"|"$/g, '')); // remove extra quotes

        ids.forEach((id, index) => {
          parsedRoles.push({
            value: parseInt(id),
            label: names[index] || `Role ${id}`, // fallback label
          });
        });
      } else {
        console.warn("Missing Role_Ids or Role_names:", roleListt[0]);
      }
    } catch (error) {
      console.error("Failed to parse role data", error);
    }
  }

  const parsedReport = useMemo(() => {
    const result = [];

    if (reportList?.length > 0) {
      const { Report_by_User_Ids, Report_By_User_Names } = reportList[0] || {};

      if (
        typeof Report_by_User_Ids === 'string' &&
        typeof Report_By_User_Names === 'string'
      ) {
        try {
          const ids = Report_by_User_Ids.replace(/[\[\]\s]/g, '').split(',');
          const names = Report_By_User_Names.replace(/[\[\]]/g, '')
            .split(',')
            .map((name) => name.trim().replace(/^"|"$/g, ''));

          ids.forEach((id, i) =>
            result.push({ value: parseInt(id), label: names[i] })
          );
        } catch (err) {
          console.error('Failed to parse role data', err);
        }
      } else {
        console.warn('⚠️ Report_by_User_Ids or Report_By_User_Names is missing or invalid:', {
          Report_by_User_Ids,
          Report_By_User_Names,
        });
      }
    }

    return result;
  }, [reportList]);



  const [editPopup, setEditPopup] = useState(false);
  const [editFormData, setEditFormData] = useState({
    id: "",
    firstName: "",
    lastName: "",
    password: "",
    emailId: "",
    depart: "",
    role: "",
    report_by: ""
  });

  const handleEditPopup = (user) => {
    const matching = Array.isArray(parseddReport)
      ? parseddReport.find(rep => rep.label === user.report_by)
      : null;

    const deptMatch = Array.isArray(departmentList)
      ? departmentList.find(dep => dep.id === user?.dept_id)
      : null;

    setEditFormData({
      id: user?.id,
      firstName: user?.first_name,
      lastName: user?.last_name,
      password: user?.mobile || "",
      emailId: user?.email,
      depart: deptMatch || "",
      role: user?.role_id,
      report_by: matching?.value || null
    });

    setSelectedDepartment({
      value: user?.dept_id,
      label: deptMatch?.dept_name || ""
    });

    setSelectedRole(user?.role_id);
    setSelectedReport(user?.report_by);

    fetchUsersRoleList(user?.dept_id);
    fetchSelectList({ value: user?.dept_id }, user?.role_id);

    setEditPopup(true);
  };

  const updateUserData = async (e) => {
    e.preventDefault();

    const data = {
      id: editFormData?.id,
      first_name: editFormData.firstName,
      last_name: editFormData.lastName,
      email: editFormData.emailId,
      password: editFormData.password,
      dept_id: String(selectedDepartment?.value),
      role_id: String(selectedRole),
      report_by: String(selectedReport),
    };
    console.log(data);

    const payload = { data: encryptLocal(JSON.stringify(data)) };

    try {
      const res = await updateUserList(payload, token);
      console.log(res)
      const decryptData = decryptLocal(res?.data?.data);
      console.log(decryptData)
      const userData = JSON.parse(decryptData);

      if (userData?.Status === "200") {
        ToastSuccess(userData?.token);
        setEditPopup(false);
        fetchUsersList();
      }
    } catch (error) {
      console.error("Update Error:", error);
      AxiosError(navigate, error);
    }
  };

  const departmentOptions = Array.isArray(departmentList)
    ? departmentList.map((item) => ({
      value: item.id,
      label: item.dept_name,
    }))
    : [];

  const handleDelete = async (item) => {
    const telemetryObj = await gettelemetry();
    const data = {
      id: item?.id,
      status: 2,
    };

    console.log(data);

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateUserStatus(payload, token, navigate);
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData);

      if (userData?.Status === "200") {
        ToastSuccess(userData?.Msg);
        fetchUsersList();
      } else {
        ToastError(userData?.data?.Err || 'Failed to delete');
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  console.log("selectedReport", selectedReport)

  console.log("Match in parsedReport:", parsedReport.find(rep => rep.value === selectedReport));
  const parseddReport = Array.isArray(userList)
    ? userList.map(user => ({
      value: user.roprt_by,
      label: user.report_by,
    }))
    : [];

  console.log("✅ selectedReport ID:", selectedReport);
  console.log("✅ parsedReport:", parseddReport);
  console.log("✅ Match Found:", parseddReport.find(rep => rep.value === selectedReport));

  useEffect(() => {
    if (dep_id !== "1" && UserDetails?.dept_id && UserDetails?.dept_name) {
      console.log("Non-admin department:", {
        value: UserDetails.dept_id,
        label: UserDetails.dept_name,
      });
    }
  }, [dep_id, UserDetails]);

  const matchedDepartment = departmentList?.find(
    (dept) => dept.id === UserDetails?.dept_id
  );


  if (matchedDepartment) {
    console.log("Matched Department Name:", matchedDepartment.dept_name);
  } else {
    console.log("No matching department found.");
  }

  console.log("UserDetails.dept_id:", UserDetails?.dept_id);
  console.log("departmentList:", departmentList);

  const matchedDept = Array.isArray(departmentList)
    ? departmentList.find((d) => d.id == UserDetails?.dept_id)
    : undefined;

  console.log("Matched Department:", matchedDept?.dept_name);

  useEffect(() => {
    if (matchedDept?.id) {
      setSelectedDepartment({ value: matchedDept.id, label: matchedDept.dept_name });
      fetchUsersRoleList(matchedDept.id);
    }
  }, [matchedDept]);

  return (
    <div>
      <div className='mt-10'>
        <div className='flex flex-wrap justify-between items-center gap-5'>
          <span className='page__name block'>All Users List</span>
          <div className='flex flex-wrap gap-3 items-center gap-x-4'>
            <div className="search__container flex items-center px-4">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                type="search"
                placeholder="Search here..."
              />
              <button onClick={fetchUsersList} style={{ color: "#0A84FF" }}>
                <FiSearch />
              </button>
            </div>
            {/* {permission?.some((mod) => mod.module_id === 27 &&
              mod.permissions?.some((perm) => perm.permission_id === 106)) && ( */}
              <button className='add__btn px-4 py-2 cursor-pointer' onClick={handlePopup}>Add New User</button>
              {/* )} */}
          </div>
        </div>
        <div className='tableList__container'>
          <table>
            <thead>
              <tr>
                <th>S.No</th>
                <th>Name</th>
                <th>Email</th>
                <th>Created</th>
                <th>Status</th>
                <th>Action</th>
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
              ) : userList?.length > 0 ? (
                userList.map((item, index) => (
                  <tr key={item.id || index}> {/* ✅ ADD THIS LINE */}
                    <td> {currentPage * itemsPerPage + (index + 1)} </td>
                    <td> {item?.first_name} {item?.last_name} </td>
                    <td> {item?.email} </td>
                    <td>{dayjs(item?.created_at).format('YYYY-MM-DD')}</td>
                    <td className='grid place-content-center h-full'>
                      {item?.status === 1 ? (
                        <span className="table__active flex items-center gap-x-2"><GoDotFill /> Active</span>
                      ) : item?.status === 0 ? (
                        <span className="table__reject flex items-center gap-x-2"><GoDotFill /> Deactive</span>
                      ) : item?.status === "3" ? (
                        <span className="table__reject flex items-center gap-x-2"><GoDotFill /> Rejected</span>
                      ) : null}
                    </td>
                    <td>
                      {/* {permission?.some((mod) => mod.module_id === 27 &&
                        mod.permissions?.some((perm) => perm.permission_id === 107)) && ( */}
                          <Switch
                            checked={item?.status === 1}
                            onChange={() => updateUser(item?.id, item?.status === 1 ? 0 : 1)}
                          />
                          {/* )} */}
                    </td>
                    <td>
                      <div className='flex justify-center gap-3 items-center'>
                        {/* {permission?.some((mod) => mod.module_id === 27 &&
                          mod.permissions?.some((perm) => perm.permission_id === 107)) && ( */}
                            <button onClick={() => handleEditPopup(item)} className="edit-tooltip-btn">
                              <FiEdit /><span className="edit-tooltip">Edit</span>
                            </button>
                           {/* )} */}
                        {permission?.some((mod) => mod.module_id === 27 &&
                          mod.permissions?.some((perm) => perm.permission_id === 108)) && (
                            <button onClick={() => handleDelete(item)} className="delete-tooltip-btn"
                            > <BiTrash size={14} /> <span className="delete-tooltip">Delete</span>
                            </button>)}
                      </div>
                    </td>
                  </tr>
                ))) : (
                <tr>
                  <td colSpan="10" className='text-center py-4 text-white'>No Data</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Popup Section */}

      <div className={`user__popupContainer flex justify-center ${popup ? "open" : ""} `}>
        <div className='user__popup bg-[#fff] px-5 py-7'>
          <div className='flex items-center'>
            <span className='add__departName block'>Add New User</span>
            <div className='close__container grid place-content-center ml-auto cursor-pointer' onClick={handlePopup}>
              <span> <IoCloseSharp className='close__icon' /> </span>
            </div>
          </div>
          <form className='grid grid-cols-2 gap-x-3 gap-y-5 mt-10' onSubmit={addUser} autoComplete='off'>
            <div>
              <span className='input__label mb-2 block'>First Name</span>
              <input className='popup__input px-4' placeholder='Enter First Name' name='firstName' value={formData.firstName} onChange={handleInput} />
              {formDataError.firstName && <span className='error__msg'> {formDataError.firstName} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Last Name</span>
              <input className='popup__input px-4' placeholder='Enter Last Name' name='lastName' value={formData.lastName} onChange={handleInput} />
              {formDataError.lastName && <span className='error__msg'> {formDataError.lastName} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Password</span>
              <input className='popup__input px-4' placeholder='Enter Passwordr' name='password' value={formData.password} onChange={handleInput} />
              {formDataError.password && <span className='error__msg'> {formDataError.password} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Email Address</span>
              <input className='popup__input px-4' placeholder='Enter Email Address' name='emailId' value={formData.emailId} onChange={handleInput} />
              {formDataError.emailId && <span className='error__msg'> {formDataError.emailId} </span>}
            </div>
            <div>
              <span className='input__label mb-2 block'>Department List</span>

              {dep_id === "1" ? (<Select
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 })
                }}
                className="select__option mt-5"
                options={(departmentList || []).map((item) => ({
                  value: item.id, label: item.dept_name,
                }))}
                placeholder="Select a Department"
                onChange={(selectedOption) => {
                  setSelectedDepartment(selectedOption);
                  if (selectedOption?.value) {
                    fetchUsersRoleList(selectedOption.value);
                  }
                }}
              />) : (<Select
                // isDisabled={true}
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 }),
                }}
                className="select__option mt-5"
                value={
                  matchedDept
                    ? { value: matchedDept.id, label: matchedDept.dept_name }
                    : null
                }
                placeholder="Select a Department"
              // options={departmentList.map((d) => ({
              //   value: d.id,
              //   label: d.dept_name,
              // }))}
              />)}

              {formDataError.depart && (<span className="error__msg">{formDataError.depart}</span>)}
            </div>

            <div>
              <span className='input__label mb-2 block'>Role List</span>
              <Select
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 })
                }}
                className="select__option mt-5"
                options={parsedRoles}
                placeholder="Select a Role"
                onChange={(selectedOption) => {
                  const roleId = selectedOption?.value;
                  setSelectedRole(roleId);
                  if (selectedDepartment && roleId) {
                    fetchSelectList(selectedDepartment, roleId); // pass both values
                  }
                }}
              />
              {formDataError.role && <span className="error__msg">{formDataError.role}</span>} {/* ✅ Correct error display */}
            </div>

            <div>
              <span className='input__label mb-2 block'>Report By</span>
              <Select
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 })
                }}
                className="select__option mt-5"
                options={parsedReport}
                placeholder="Select a Report Manager"
                onChange={(selectedOption) => {
                  const reportId = selectedOption?.value;
                  setSelectedReport(reportId);
                  console.log("selectedReport", selectedReport)
                }}
              />
              {formDataError.Report_By_User_Names && <span className="error__msg">{formDataError.Report_By_User_Names}</span>} {/* ✅ Correct error display */}
            </div>

            <div className='grid place-content-center col-span-2'>
              <button className='popup__btn' type='submit'>Submit</button>
            </div>
          </form>
        </div>
      </div>

      {/* {editPopup && ( */}
      <div className={`user__popupContainer flex justify-center ${editPopup ? "open" : ""} `}>
        <div className="user__popup bg-[#fff] px-5 py-7">
          <div className="flex items-center">
            <span className="add__departName block">Update User</span>
            <div className="close__container grid place-content-center ml-auto cursor-pointer" onClick={() => setEditPopup(false)}>
              <IoCloseSharp className="close__icon" />
            </div>
          </div>
          <form className="grid grid-cols-2 gap-x-3 gap-y-5 mt-10" onSubmit={updateUserData}>
            <div>
              <span className="input__label mb-2 block">First Name</span>
              <input
                className="popup__input px-4"
                value={editFormData.firstName}
                onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
              />
            </div>
            <div>
              <span className="input__label mb-2 block">Last Name</span>
              <input
                className="popup__input px-4"
                value={editFormData.lastName}
                onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
              />
            </div>
            <div>
              <span className="input__label mb-2 block">Password</span>
              <input

                className="popup__input px-4"
                value={editFormData.password}
                onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                maxLength={10}
                placeholder='Enter Password'
              />
            </div>
            <div>
              <span className="input__label mb-2 block">Email Address</span>
              <input
                className="popup__input px-4"
                value={editFormData.emailId}
                onChange={(e) => setEditFormData({ ...editFormData, emailId: e.target.value })}
              />
            </div>

            <div>
              <span className="input__label mb-2 block">Department</span>
              {dep_id === "1" ? (<Select
                className="select__option"
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 })
                }}
                value={
                  selectedDepartment ||
                  departmentOptions?.find(
                    (opt) => opt.label === userList?.dept_name || opt.value === userList?.dept_id
                  ) || null
                }
                options={departmentOptions}
                onChange={(selectedOption) => {
                  setSelectedDepartment(selectedOption);
                  fetchUsersRoleList(selectedOption.value);
                }}
                placeholder="Select Department Name"
              />) : (<Select
                // isDisabled={true}
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 }),
                }}
                className="select__option"
                value={
                  matchedDept
                    ? { value: matchedDept.id, label: matchedDept.dept_name }
                    : null
                }
                placeholder="Select a Department"
              // options={departmentList.map((d) => ({
              //   value: d.id,
              //   label: d.dept_name,
              // }))}
              />)}
            </div>

            <div>
              <span className="input__label mb-2 block">Role</span>
              <Select
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 })
                }}
                className="select__option"
                value={parsedRoles.find(role => role.value === selectedRole)}
                options={parsedRoles}
                onChange={(selectedOption) => {
                  setSelectedRole(selectedOption.value);
                  fetchSelectList(selectedDepartment, selectedOption.value);
                }}
              />
            </div>

            <div>
              <span className="input__label mb-2 block">Report By</span>
              {/* <Select
                    styles={{
                      menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                      menu: (base) => ({ ...base, zIndex: 9999 })
                   }}
                  className="select__option"
                  value={parsedReport.find(rep => rep.value === selectedReport) || editFormData.report_by || null}
                  options={parsedReport}
                  onChange={(selectedOption) => setSelectedReport(selectedOption.value)}
                  placeholder="Select a Report By"
                /> */}
              <Select
                className="select__option"
                styles={{
                  menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  menu: (base) => ({ ...base, zIndex: 9999 }),
                }}
                options={parsedReport}
                placeholder="Select a Report By"
                value={
                  parsedReport.find((rep) => rep.label === selectedReport) || null
                }
                onChange={(selectedOption) => {
                  setSelectedReport(selectedOption?.label || ""); // store name
                  setEditFormData((prev) => ({
                    ...prev,
                    roprt_by: selectedOption?.value || "",
                    report_by: selectedOption?.label || "",
                  }));
                }}
              />

            </div>

            <div className="grid place-content-center col-span-2">
              <button className="popup__btn" type="submit">
                Update
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* )} */}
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

export default UserList