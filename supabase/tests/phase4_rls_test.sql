begin;
select plan(8);
set local role authenticated;
set local request.jwt.claims = '{"wallet_address":"0x1111111111111111111111111111111111111111"}';
select lives_ok($$insert into public.developer_projects(owner_address,name,network) values ('0x1111111111111111111111111111111111111111','Owner project','testnet')$$, 'owner can create project');
select throws_ok($$insert into public.developer_projects(owner_address,name,network) values ('0x2222222222222222222222222222222222222222','Other project','testnet')$$, '42501', null, 'cannot create project for another wallet');
select is((select count(*)::int from public.developer_projects where owner_address='0x1111111111111111111111111111111111111111'), 1, 'owner reads own project');
select is((select count(*)::int from public.developer_projects where owner_address='0x2222222222222222222222222222222222222222'), 0, 'other project hidden');
set local request.jwt.claims = '{"wallet_address":"0x2222222222222222222222222222222222222222"}';
select is((select count(*)::int from public.developer_projects), 0, 'second wallet cannot read first wallet projects');
select is_empty($$delete from public.developer_projects returning id$$, 'second wallet cannot delete first wallet project');
set local role anon;
select throws_ok($$select * from public.developer_projects$$, '42501', null, 'anonymous project reads denied');
select throws_ok($$select * from public.scan_reports$$, '42501', null, 'anonymous report reads denied');
select * from finish();
rollback;

