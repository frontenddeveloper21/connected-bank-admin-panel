import React, { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { gettelemetry } from '../../utilities/Api.config';
import { departmentListSuccess, moduleListSuccess, roleListSuccess } from './UserSlice';
import { AxiosError } from '../../utilities/SessionExpiry';
import { addModules, addRoles, AxiosPost, updateRole, updateRolePermissions, updateRoles, userDepartmentList, userModuleList, userRoleList } from '../../utilities/axios';
import { BiEditAlt } from 'react-icons/bi';
import dayjs from 'dayjs';
import ReactPaginate from 'react-paginate';
import { MdKeyboardDoubleArrowLeft, MdKeyboardDoubleArrowRight } from 'react-icons/md';
// import Select from 'react-dropdown-select';
import Select from 'react-select';
import { IoCloseSharp } from 'react-icons/io5';
import { ToastError, ToastSuccess } from '../../utilities/toast';
import { HiOutlineUsers } from 'react-icons/hi';
import { RiUserSettingsFill } from 'react-icons/ri';
import Loader from '../../component/loader/loader';
import { AppKeys } from '../../utilities/AppKeys';
import axios from "axios";
import { FiSearch } from 'react-icons/fi';
import { decryptLocal, encryptLocal } from '../../utilities/crypto';

const Role = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const departmentList = useSelector((state) => state.user?.departList);
  const moduleList = useSelector((state) => state.user?.moduleListing);
  const filteredModules = moduleList?.filter(item => item?.status === "0" || item?.status === "1");
  const [searchQuery, setSearchQuery] = useState('');
  const [mainSelection, setMainSelection] = useState(null);
  const permission = useSelector((state) => state.login?.permissionList?.[0]?.module_permissions);
  const [updatePopup, setUpdatePopup] = useState(false);
  const [loader, setLoader] = useState(false);
  const [formData, setFormData] = useState({ mid: '', role: null });
  const [formDataError, setFormDataError] = useState({});
  const itemsPerPage = 100;
  const token = useSelector((state) => state.login?.login?.token);
  const roleList = useSelector((state) => state.user?.roleList);
  const [popup, setPopup] = useState(false);
  const [roleId, setRoleId] = useState("");
  const [deptId, setDeptId] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [selectedRoleId, setSelectedRoleId] = useState(null);
  const [multiSelectId, setMultiSelectId] = useState(null);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const handleRoleChange = (selectedOptions) => {
    setSelectedRoles(selectedOptions || []);  // always an array
    console.log("Selected roleId:", selectedRoles.map(role => role.value)); console.log("✅ selectedRoles:", selectedRoles);
    console.log("✅ roleList:", roleList);
    selectedRoles.map(role => role.value)
  };

  console.log("ROLE IDS", roleList.map(r => r.id));

  const [addRoleError, setAddRoleError] = useState("")

  const [addRoleLoader, setAddRoleLoader] = useState(false)
  const [updateRole, setUpdateRole] = useState("")
  const [UpdateRoleError, setUpdateRoleError] = useState("")

  const updateList = useSelector((state) => state?.userManagementData?.updateRoleList);
  console.log(updateList);


  // Convert dept_id to an integer (assuming we need the first item in updateRoleList)
  const selectedDeptId = updateList?.[0]?.dept_id ? parseInt(updateList[0].dept_id, 10) : null;
  const selectedDepartment = departmentList.find((dept) => dept.id === selectedDeptId);

  const [form, setForm] = useState({
    id: '',
    role_name: '',
    dept_id: '',
    status: '',
  });

  const [formUpdateData, setFormUpdateData] = useState({
    id: '',
    role_name: '',
    dept_id: '',
    status: '',
    dept_name: "",
  });


  const [assignedPermissionIds, setAssignedPermissionIds] = useState([]);

  const permissionOptions = [
    { id: 1, label: "View" },
    { id: 2, label: "Create" },
    { id: 3, label: "Update" },
    { id: 4, label: "Delete" },
  ];

  const handleCheckboxChange = (id) => {
    setPermissions((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };
  const fetchUsersRoleList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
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

      const response = await userRoleList(url, token, navigate, bodyData);
      console.log("module response", response)
      const decryptData = decryptLocal(response?.data?.data);

      const userData = JSON.parse(decryptData);
      console.log("module userdata", userData);
      dispatch(roleListSuccess(userData?.data));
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
      fetchUsersRoleList();
    }
  }, [token, mainSelection, currentPage, searchQuery]);

  const fetchModuleList = async () => {
    const telemetryObj = await gettelemetry();
    const params = {
      search: String(searchQuery) || ''
    };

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
    } catch (error) {
      AxiosError(navigate, error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    fetchModuleList()
  }, []);

  const handlePopup = () => {
    setPopup(!popup);
    setFormData({ mid: '', role: null }); // Reset form
    setFormDataError({});
  };

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const fetchUsersDepartList = async () => {
      const telemetryObj = await gettelemetry();
      const params = {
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
      } catch (error) {
        AxiosError(navigate, error);
      } finally {
        setLoader(false);
      }
    };

  const addRoleList = async (e) => {
    e.preventDefault();
    // const deptIds = deptId.map(item => item.value);
    try {
      const telemetryObj = await gettelemetry();
      const data = {
        role_name: role,
        dept_id: String(deptId?.value),
        Report_to: selectedRoles.map(role => role.value),
        permission_id: selectedPermissionss,
        telemetry: telemetryObj
      };

      console.log("add role data", data)
      const encryptedData = encryptLocal(JSON.stringify(data));
      const payload = { data: encryptedData };

      const res = await addRoles(payload, token, navigate);
      console.log(res)
      const decrypted = decryptLocal(res?.data?.data);
      const result = JSON.parse(decrypted);
      console.log(result)

      if (result?.status === '200') {
        setPopup(false);
        ToastSuccess(result?.Msg);
        fetchUsersRoleList()
        setFormDataError({});
      } else {
        ToastError(result?.data?.Err || 'Submission failed');
      }
    } catch (err) {
      ToastError('Something went wrong');
      console.error(err);
    }
  };


  const updateInvoice = async (e) => {
    e.preventDefault();
    const telemetryObj = await gettelemetry();
    const data = {
      id: String(form?.id),
      role_name: form?.role_name,
      dept_id: String(form?.dept_id),
      status: String(form?.status),
      telemetry: telemetryObj,
    };

    console.log(data)

    try {
      const payload = { data: encryptLocal(JSON.stringify(data)) };
      const res = await updateRole(payload, token, navigate);
      console.log(res)
      const userData = JSON.parse(decryptLocal(res?.data?.data));
      console.log(userData)
      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg);
        setUpdatePopup(false);
        // setFormData1({ module_name: '', parent_id: '', status: 1 });
        fetchUsersRoleList();
      } else {
        ToastError(userData?.data?.Err);
      }
    } catch (err) {
      ToastError("Something went wrong");
    }
  };

  const [role, setRole] = useState("")
  const [roleError, setRoleError] = useState("")

  const handleModuleChange = (selectedOption) => {
    setDeptId(selectedOption); // Store full object, not just value
    console.log("Selected DeptId:", deptId);
    console.log("Selected DeptId value:", deptId?.value);
  };


  const updateSubmit = async (e) => {
    e.preventDefault();
    const data = {
      id: String(formUpdateData?.id),
      role_name: formUpdateData?.role_name,
      dept_id: String(formUpdateData?.dept_id),
      // Report_to: JSON.stringify(multiSelectId.map(role => role.value)),
      Report_to: multiSelectId.map(role => role.value),
      status: formUpdateData?.status,
    };

    console.log("Updating Permission:", data);

    const payload = {
      data: encryptLocal(JSON.stringify(data)),
    };

    try {
      const res = await updateRoles(payload, token, navigate);
      console.log("Raw API Response:", res);
      let decryptData = decryptLocal(res?.data);
      console.log("Decrypted Response:", JSON.parse(decryptData));
      const userData = JSON.parse(decryptData);
      if (userData?.status === "200") {
        ToastSuccess(userData?.Msg)
        handleUpdatePopup()
      }
    } catch (err) {
      console.error("Error updating permission:", err);
    }
  };

  const handlePermissionChange = (moduleName, permissionName) => {
    console.log("✅ handlePermissionChange called with:", moduleName, permissionName);

    const permissionOrder = ['view', 'create', 'update', 'delete'];
    const foundModule = filteredModules.find((m) => m.module === moduleName);
    if (!foundModule) return;

    let permissionIdsArray = [];
    try {
      permissionIdsArray = JSON.parse(foundModule.permission_ids || "[]");
    } catch (e) {
      console.error("❌ JSON parse error:", e);
      return;
    }

    const index = permissionOrder.indexOf(permissionName);
    if (index === -1 || !permissionIdsArray[index]) return;

    const permissionId = permissionIdsArray[index];

    // ✅ Use assignedPermissionIds instead of permissions
    const isChecked = assignedPermissionIds.includes(permissionId);

    if (isChecked) {
      console.log("❌ Unchecking permission:", permissionId);
      setAssignedPermissionIds((prev) => prev.filter((id) => id !== permissionId));
      setPermissions((prev) =>
        prev.filter(
          (p) => !(p.module === moduleName && p.permission === permissionName)
        )
      );
      sendSinglePermissionToAPI(permissionId, "2");
    } else {
      console.log("✅ Checking permission:", permissionId);
      setAssignedPermissionIds((prev) => [...prev, permissionId]);
      setPermissions((prev) => [
        ...prev,
        { module: moduleName, permission: permissionName },
      ]);
      sendSinglePermissionToAPI(permissionId, "1");
    }
  };

  const sendSinglePermissionToAPI = async (id, status) => {
    const data = {
      role_id: String(selectedRoleId),
      per_id: String(id),
      status: String(status)
    };

    console.log(data)
    const payload = { data: encryptLocal(JSON.stringify(data)) }; // ✅ fix typo if needed

    console.log("🚀 Sending payload to API:", payload); // ✅ moved here after defining

    try {
      const res = await updateRolePermissions(payload, token, navigate);
      console.log(res)
      let decryptData = decryptLocal(res?.data);
      console.log(decryptData)
      console.log("✅ Decrypted Response:", JSON.parse(decryptData));
    } catch (err) {
      console.error("❌ Error updating permission:", err);
    }
  };
  const departmentOptions = departmentList?.map((item) => ({
    value: item.dept_id,
    label: item.dept_name,
  })) || [];

  const handleUpdatePopup = (item) => {
    const dept_id = departmentList?.find(dept => dept.dept_name === item?.dept_name)?.id;
    const dept_name = departmentList?.find(dept => dept.dept_name === item?.dept_name)?.dept_name;
    // const multiSelectReport = roleList?.find(role => role.id === item?.report_to)?.role_name;
    // console.log("multiSelectReport", multiSelectReport)
    console.log("dept_id", dept_id)
    console.log("dept_name", dept_name)
    setSelectedRoleId(item?.id);
    setUpdateRole(item?.role_name);
    setFormUpdateData({
      id: item?.id,
      role_name: item?.role_name,
      dept_id: dept_id,
      status: item?.status,
      dept_name: dept_name,

    });

    try {
      const parsed = JSON.parse(item?.module_permissions || "[]");
      const permissionIds = parsed.flatMap(mod =>
        mod.permissions.map(p => p.permission_id)
      );
      setAssignedPermissionIds(permissionIds);
    } catch (err) {
      console.error("❌ Failed to parse module_permissions:", err);
      setAssignedPermissionIds([]);
    }
    setUpdatePopup(!updatePopup);
  };

  useEffect(() => {
    if (selectedRoleId) {
      handlePermissionChange(selectedRoleId);
      fetchUsersRoleList()
      fetchUsersDepartList()
    }
  }, [roleList]);

  useEffect(() => {
    console.log("✅ assignedPermissionIds updated:", assignedPermissionIds);
  }, [assignedPermissionIds]);


  // const parsedModules = useMemo(() => {
  //   return filteredModules.map((module) => {
  //     let ids = [];
  //     let names = [];
  //     try {
  //       ids = JSON.parse(module.permission_ids);
  //       names = JSON.parse(module.permission_names.replace(/'/g, '"'));
  //     } catch (err) {
  //       console.error(`Error parsing permissions for module ${module.module}`, err);
  //     }

  //     const permissions = ids.map((id, index) => ({
  //       permission_id: id,
  //       permission_name: names[index] || `Unknown-${index}`,
  //     }));

  //     return {
  //       ...module,
  //       permissions,
  //     };
  //   });
  // }, [moduleList]);

  const handlePermissionChangee = (permissionId) => {
    setSelectedPermissionss((prev) =>
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const safeParse = (str) => {
    try {
      return JSON.parse(str);
    } catch (e) {
      const fixed = str
        .replace(/^\[|\]$/g, '')
        .split(',')
        .map((s) => s.trim().replace(/^"|"$/g, ''))
        .map((s) => `"${s}"`)
        .join(',');

      return JSON.parse(`[${fixed}]`);
    }
  };

  const [selectedPermissionss, setSelectedPermissionss] = useState([]);

  useEffect(() => {
    console.log("Selected Permissions:", selectedPermissionss);
  }, [selectedPermissionss]);
  console.log("Selected Value:", formUpdateData.dept_id, formUpdateData.dept_name);

  console.log(
    "Expected Value:",
    JSON.stringify([
      {
        value: formUpdateData.dept_id,
        label: formUpdateData.dept_name,
      },
    ])
  );

  const departmentOptionss = (departmentList || []).map((item) => ({
    value: item.id,
    label: item.dept_name,
  }));

  return (
    <div>
      <div className='flex items-centern flex-wrap gap-3 justify-between'>
        <span className='block page__name'>Role List</span>
        <div className='flex justify-center items-center gap-3'>
          <div className="search__container flex items-center px-4">
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              type="search"
              placeholder="Search here..."
            />
            <button onClick={fetchUsersRoleList} style={{ color: "#0A84FF" }}>
              <FiSearch />
            </button>
          </div>
          {/* {permission?.some((mod) => mod.module_id === 26 &&
            mod.permissions?.some((perm) => perm.permission_id === 102)) && ( */}
              <button className='add__btn px-2 py-3 text-nowrap md:px-4 md:py-2 ml-auto cursor-pointer' onClick={handlePopup}>Add Role</button>
              {/* )} */}
        </div>
      </div>

      <div className='grid place-content-center sm:grid-cols-2 lg:grid-cols-3 mt-10 gap-5'>
        {roleList?.length > 0 ? (roleList.map((item, index) => (
          <div className='role__list p-5' key={`${item.id}-${index}`}>
            <div className='flex items-center gap-x-4'>
              <span className='role__listIcon'> <HiOutlineUsers /> </span>
              <span className='role__listName block'> {item?.role_name} </span>
              <span className={`md:px-3 px-2 py-1 ml-auto ${item?.status === "1" ? "activeState" : "deActiveState"}`}>
                {item?.status === "1" ? "Active" : "Deactive"}
              </span>
            </div>
            <span className='roleList__count block mt-6 mb-10'>{item?.dept_name} Department</span>
            {/* {permission?.some((mod) => mod.module_id === 26 &&
              mod.permissions?.some((perm) => perm.permission_id === 103)) && ( */}
                <button className='roleList__btn flex items-center justify-center gap-x-3 cursor-pointer'

                  onClick={() => {
                    const reportToIds = JSON.parse(item?.ropert_to || "[]");
                    const matchedRoles = roleList.filter(role => reportToIds.includes(role.id));
                    const formattedRoles = matchedRoles.map(role => ({
                      value: role.id,
                      label: role.role_name
                    }));
                    setMultiSelectId(formattedRoles); // ✅ Set selected roles for Select
                    setSelectedRoleId(item?.id);
                    handleUpdatePopup(item);
                  }}
                >  <RiUserSettingsFill className='GrUserSettings__role' /> Edit Role</button>
                 {/* )} */}
          </div>))) : (
          <span>No Role</span>
        )}
      </div>

      {/* Role Popup */}

      <div className={`popup__container ${popup ? "open" : ""} flex justify-center overflow-x-auto`}>
        <div className="popup__content mx-5 w-full sm:w-4/5 lg:w-3/5 px-2 sm:px-5 py-7 bg-white rounded-md shadow-md max-h-[90vh] flex flex-col">

          {/* Header */}
          <div className="flex items-center">
            <span className="add__departName block text-xl text-nowrap font-semibold">Add Role</span>
            <div
              className="close__container grid place-content-center ml-auto cursor-pointer"
              onClick={handlePopup}
            >
              <IoCloseSharp className="close__icon text-2xl" />
            </div>
          </div>

          {/* Sticky Form Inputs */}
          <div className="sticky top-0 z-10 bg-white pb-4 pt-2">
            <input
              placeholder="Enter Role"
              className="popup__input px-4 mt-5 w-full border rounded py-2"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />
            {roleError && <span className="block error__msg text-red-500">{roleError}</span>}

            <Select
              className="select__option mt-5"
              styles={{
                menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                menu: (base) => ({ ...base, zIndex: 9999 }),
              }}
              isMulti={false}
              options={(departmentList || []).map((item) => ({
                value: item.id,
                label: item.dept_name,
              }))}
              onChange={handleModuleChange}
              value={deptId}
              placeholder="Select a Department"
            />

            <Select
              className="select__option mt-5"
              isMulti={true}
              options={(roleList || []).map((item) => ({
                value: item.id,
                label: item.role_name,
              }))}
              onChange={handleRoleChange}
              value={selectedRoles}
              placeholder="Select Reporting Role"
            />
          </div>

          {/* Scrollable Permissions Section */}
          <div className="overflow-y-auto flex-1 mt-4 pr-1">
            <div className="grid grid-cols-7 gap-4">
              <div className="col-span-3 font-bold">MODULE</div>
              <div className="col-span-4 font-bold">PERMISSIONS</div>

              {Array.isArray(filteredModules) &&
                filteredModules.map((moduleItem) => {
                  let permissionIds = [];
                  let permissionNames = [];

                  try {
                    permissionIds = safeParse(moduleItem.permission_ids);
                    permissionNames = safeParse(moduleItem.permission_names);
                  } catch (err) {
                    console.error("Failed to parse permission data", err);
                  }

                  const permissions = permissionIds.map((id, index) => ({
                    id,
                    name: permissionNames[index] || "",
                  }));

                  return (
                    <React.Fragment key={moduleItem.id}>
                      <div className="col-span-3 font-medium">{moduleItem.module}</div>
                      <div className="col-span-4 flex gap-5 flex-wrap">
                        {["view", "create", "update", "delete"].map((action, index) => {
                          const permission = permissions.find(
                            (p) => p.name.toLowerCase() === action
                          );
                          if (!permission) {
                            return (
                              <div key={action} className="flex items-center gap-x-1 opacity-50">
                                <input type="checkbox" disabled />
                                <label className="text-sm">
                                  {action.charAt(0).toUpperCase() + action.slice(1)}
                                </label>
                              </div>
                            );
                          }

                          return (
                            <div key={permission.id} className="flex items-center gap-x-1">
                              <input
                                type="checkbox"
                                id={`perm-${permission.id}`}
                                name={action}
                                checked={selectedPermissionss.includes(permission.id)}
                                onChange={() => handlePermissionChangee(permission.id)}
                              />
                              <label htmlFor={`perm-${permission.id}`} className="text-sm">
                                {action.charAt(0).toUpperCase() + action.slice(1)}
                              </label>
                            </div>
                          );
                        })}
                      </div>
                    </React.Fragment>
                  );
                })}
            </div>
          </div>

          {/* Sticky Save Button */}
          <div className="sticky bottom-0 bg-white pt-4 mt-2">
            <div className="grid place-content-center">
              <button
                onClick={addRoleList}
                type="submit"
                className="popup__btn px-6 py-2 bg-[#0A84FF] text-white rounded hover:bg-[#0A84FF]"
              >
                Save Role
              </button>
            </div>
          </div>

        </div>
      </div>


      {/* { addRoleError && <span className='block error__msg'> { addRoleError } </span> } */}
      {/*                 
                    <div className="mt-10 grid place-content-center">
                         <button className='popup__btn grid place-content-center'> <Loader /> </button> : 
                        <button className="popup__btn" type="submit">Submit</button> 
                    </div>
                </form>
            </div>

            
        </div> */}

      {/* Update Popup */}
     <div className={`popup__container ${updatePopup ? "open" : ""} flex justify-center overflow-x-auto`}>
  <div className="popup__content mx-5 w-full sm:w-4/5 lg:w-3/5 px-2 sm:px-5 py-7 bg-white rounded-md shadow-md max-h-[90vh] flex flex-col">

    {/* Header */}
    <div className="flex items-center">
      <span className="add__departName block text-xl text-nowrap font-semibold">
        Update Role
      </span>
      <div
        className="close__container grid place-content-center ml-auto cursor-pointer"
        onClick={handleUpdatePopup}
      >
        <IoCloseSharp className="close__icon text-2xl" />
      </div>
    </div>

    {/* Sticky Form Inputs */}
    <div className="sticky top-0 z-10 bg-white pb-4 pt-2">
      <input
        placeholder="Enter Role"
        className="popup__input px-4 mt-5 w-full border rounded py-2"
        value={formUpdateData.role_name}
        onChange={(e) =>
          setFormUpdateData(prev => ({ ...prev, role_name: e.target.value }))
        }
      />
      {UpdateRoleError && (
        <span className="block error__msg text-red-500">{UpdateRoleError}</span>
      )}

      <Select
        className="select__option mt-5"
        isMulti={false}
        options={departmentOptionss}
        styles={{
          menuPortal: (base) => ({ ...base, zIndex: 9999 }),
          menu: (base) => ({ ...base, zIndex: 9999 }),
        }}
        placeholder="Select a Department"
        onChange={(selected) =>
          setFormUpdateData(prev => ({
            ...prev,
            dept_id: selected?.value || "",
            dept_name: selected?.label || "",
          }))
        }
        value={
          departmentOptionss.find(
            option => option.value === formUpdateData.dept_id
          ) || null
        }
      />

      <Select
        className="select__option mt-5"
        isMulti
        options={(roleList || []).map(item => ({
          value: item.id,
          label: item.role_name,
        }))}
        value={multiSelectId}
        onChange={(selected) => setMultiSelectId(selected)}
        placeholder="Select Reporting Role"
      />
    </div>

    {/* Scrollable Permissions Section */}
    <div className="overflow-y-auto flex-1 mt-4 pr-1">
      <div className="grid grid-cols-7 gap-4">
        <div className="col-span-3 font-bold">MODULE</div>
        <div className="col-span-4 font-bold">PERMISSIONS</div>

        {Array.isArray(filteredModules) &&
          filteredModules.map(moduleItem => {
            let permissionIds = [];

            try {
              permissionIds = JSON.parse(moduleItem.permission_ids || "[]");
            } catch {
              permissionIds = [];
            }

            return (
              <React.Fragment key={moduleItem.id}>
                <div className="col-span-3 font-medium">
                  {moduleItem.module}
                </div>

                <div className="col-span-4 flex gap-5 flex-wrap">
                  {["view", "create", "update", "delete"].map((action, index) => {
                    const permissionId = permissionIds[index];

                    if (!permissionId) {
                      return (
                        <div
                          key={action}
                          className="flex items-center gap-x-1 opacity-50"
                        >
                          <input type="checkbox" disabled />
                          <label className="text-sm">
                            {action.charAt(0).toUpperCase() + action.slice(1)}
                          </label>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={permissionId}
                        className="flex items-center gap-x-1"
                      >
                        <input
                          type="checkbox"
                          checked={assignedPermissionIds.includes(permissionId)}
                          onChange={() =>
                            handlePermissionChange(moduleItem.module, action)
                          }
                        />
                        <label className="text-sm">
                          {action.charAt(0).toUpperCase() + action.slice(1)}
                        </label>
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            );
          })}
      </div>
    </div>

    {/* Sticky Save Button */}
    <div className="sticky bottom-0 bg-white pt-4 mt-2">
      <div className="grid place-content-center">
        <button
          onClick={updateSubmit}
          type="submit"
          className="popup__btn px-6 py-2 bg-[#0A84FF] text-white rounded hover:bg-[#0A84FF]"
        >
          Update Role
        </button>
      </div>
    </div>

  </div>
</div>



    </div>
  )
}

export default Role