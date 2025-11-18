import React, { useEffect, useState } from "react";
import { Box, SimpleGrid } from "@chakra-ui/react";
import Card from "components/card/Card.js";
import MemberTable from "views/admin/member/components/MemberTable";
import { Pagination, Row } from "antd";
import { Controller } from "Controller/Controller";

const tableColumnsTopCreators = [
  {
    Header: "Name",
    accessor: "name",
  },
  {
    Header: "Email",
    accessor: "email",
  },
  {
    Header: "Phone",
    accessor: "phone",
  },
  {
    Header: "Action",
    accessor: "action",
  },
];

const tableColumnsTopCreatorsInvite = [
  {
    Header: "Name",
    accessor: "name",
  },
  {
    Header: "Email",
    accessor: "email",
  },
  {
    Header: "Phone",
    accessor: "phone",
  },
];

const Member = () => {
  const [members, setMembers] = useState([]);
  const [pageCount, setPageCount] = useState(1);
  const [current, setCurrent] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [showList, setShowList] = useState("member"); // "member" | "invite"
  const [loading, setLoading] = useState(true);

  const getMemberData = async () => {
    setLoading(true);

    const normalizedSearch = searchTerm.trim();
    const searchValue = normalizedSearch === "" ? undefined : normalizedSearch;

    if (showList === "member") {
      const response = await Controller.GetCustomers(current, searchValue);
      if (response.status < 250) {
        setPageCount(response.json.count);
        setMembers(response.json.results || []);
      }
    } else {
      const response = await Controller.readInvitedList(current);
      if (response.status < 250) {
        setPageCount(response.json.count);
        setMembers(response.json.results || []);
      }
    }

    setLoading(false);
  };

  const onPageChange = (page) => {
    setCurrent(page);
  };

  const onSearch = (value = "") => {
    const normalizedValue = value.trim();
    setCurrent(1);
    setSearchTerm(normalizedValue);
  };

  useEffect(() => {
    getMemberData();
  }, [current, searchTerm, showList]);

  return (
    <Box pt={{ base: "130px", md: "80px", xl: "80px" }}>
      <SimpleGrid>
        <Card px="0px" mb="20px">
          <MemberTable
            loading={loading}
            tableData={members}
            columnsData={tableColumnsTopCreators}
            columnsDataInvite={tableColumnsTopCreatorsInvite}
            getMemberData={getMemberData}
            showList={showList}
            setShowList={setShowList}
            onSearch={onSearch}
          />

          <Row justify="center" style={{ marginTop: 12 }}>
            <Pagination
              showSizeChanger={false}
              current={current}
              total={pageCount}
              hideOnSinglePage
              onChange={onPageChange}
            />
          </Row>
        </Card>
      </SimpleGrid>
    </Box>
  );
};

export default Member;
