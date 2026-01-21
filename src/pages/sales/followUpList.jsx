import React, { useEffect } from 'react'
import "../../style/style.css"
import "../../style/popup.css"
import "../../style/account.css"
import "../../style/sales.css"

import { Link, useNavigate } from 'react-router-dom'

// React icon
import { IoArrowBack } from "react-icons/io5";
import { useDispatch, useSelector } from 'react-redux'
import { decrypt } from '../../utilities/CryptoTwo'
import { LeadsDetails } from '../../utilities/axios'
import { LastMonthListData } from './SalesSlice'

const FollowUpList = () => {
    const navigate = useNavigate();
  const dispatch = useDispatch();
  const token = useSelector((state) => state.login?.login?.token);
  const monthList = useSelector((state) => state.sales?.LastMonthList);
  useEffect(() => {

  const queryParams = {
    page: 0,
    size: 50,
    status: "1",
  };

  console.log(queryParams)

  const queryString = new URLSearchParams(queryParams).toString();
  const url = `?${queryString}`;

  LeadsDetails(url, token, navigate)
    .then((response) => {
      const decrypted = decrypt(response?.data?.data);
      const result = JSON.parse(decrypted);
      dispatch(LastMonthListData(result));
      console.log("Last month leads:", result);
    })
    .catch((err) => {
      ToastError("Something went wrong");
      console.error(err);
    });
}, []);
  return (
    <div>
        <div className='mb-10 flex items-center gap-x-5'>
            <Link to="/sales/manager"><span> <IoArrowBack className='back__icon' /></span></Link>
            <span className='block page__name'>Follow Up List</span>
        </div>
        <div className='tableList__container'>
            <table>
                <thead>
                    <tr>
                        <th>S.No</th>
                        <th>Date</th>
                        <th>Month</th>
                        <th>Lead Count</th>
                        <th>Convert Lead Count</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                        <td></td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
  )
}

export default FollowUpList