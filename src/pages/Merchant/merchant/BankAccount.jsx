import React from "react";

const BankAccount = ({ data }) => {
  return (
    <>
      <h5 className="text-xl font-semibold my-4">Bank Account</h5>
      <div className="overflow-x-auto">
        <table className="vertical-table table table-bordered table-striped table-auto w-full mb-4 border border-gray-300">
          <tbody>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Bank Type</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.bank_type || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">
                Beneficiary Name (Bank)
              </th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.bank_name || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Branch IFSC Code</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.bank_ifsc_code || "-"}
              </td>
            </tr>
            <tr>
              <th className="px-4 py-4 border-gray-300 text-left border-b">Account Number</th>
              <td className="px-4 py-4 border-gray-300 text-left border-b">
                {data?.bank_account_number || "-"}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
};

export default BankAccount;
