import React, { useEffect, useState } from 'react'
import ContactInfo from './ContactInfo';
import BusinessOverview from './BusinessOverview';
import BankAccount from './BankAccount';
import PersonalKYC from './PersonalKYC';
import { fetchViewKycStatus } from '../../../utilities/axios';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { viewKycInfo } from '../MerchantSlice';

const View = () => {
 const navigate = useNavigate()
  const { id, kycStatus } = useParams();
  const dispatch = useDispatch();
const token = useSelector((state) => state.login?.login?.token);
  const kycInfo = useSelector((state) =>
    state.merchant.kycInfo?.length > 1 ? state.merchant.kycInfo[1] : {}
  );
  const [loader, setLoader] = useState(false);

  useEffect(() => {
    if (id) {
      fetchViewKycStatusDetails({ token, id });
    }
  }, [token,id]);

  const fetchViewKycStatusDetails = async () => {
    try {
      setLoader(true);
      const response = await fetchViewKycStatus(
        {
          mid: id,
        },
        token,
        navigate
      );
      console.log(token)
      if (response && Array.isArray(response)) {
        dispatch(viewKycInfo(response));
      } else {
        dispatch(viewKycInfo([]));
      }
    } catch (error) {
      dispatch(viewKycInfo([]));
      console.error(error);
    } finally {
      setLoader(false);
    }
  };
  return (
    <div>
      <div className="relative flex flex-col min-w-0 mb-6 word-wrap-break-word bg-white border border-gray-300 rounded-md">
        <div className="px-3.5 py-5 mb-0 border-b border-gray-300 bg-white">
          <h5 className="text-lg font-semibold uppercase">
            KYC - {kycInfo?.Contact_info?.merchant_id}
          </h5>
        </div>

        <div className="p-5">
          <div className="mb-4">
            <ContactInfo data={kycInfo?.Contact_info} kycStatus={kycStatus} />
            <hr />

            <BusinessOverview
              data={kycInfo?.Business_Overview}
              kycStatus={kycStatus}
            />
            <hr />

            <BankAccount
              data={kycInfo?.account_details}
              kycStatus={kycStatus}
            />
            <hr />

            {/* <BBPS kycStatus={kycStatus} />
            <hr /> */}

            <PersonalKYC data={kycInfo?.Personal_KYC} kycStatus={kycStatus} />
            <hr />
           
            {/* <RejectedReason kycStatus={kycStatus} /> */}
            <hr />
          
            {/* <Action kycStatus={kycStatus} /> */}
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default View