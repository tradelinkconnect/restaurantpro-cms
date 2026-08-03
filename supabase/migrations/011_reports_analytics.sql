begin;

drop function if exists public.get_restaurant_reports(date, date);

create function public.get_restaurant_reports(
  date_from date default (current_date - 29),
  date_to date default current_date
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  result jsonb;

  start_date date :=
    least(
      coalesce(date_from, current_date - 29),
      coalesce(date_to, current_date)
    );

  end_date date :=
    greatest(
      coalesce(date_from, current_date - 29),
      coalesce(date_to, current_date)
    );
begin
  if not public.has_staff_permission('reports.view') then
    raise exception 'You do not have permission to view reports';
  end if;

  if end_date - start_date > 366 then
    raise exception 'Report date range cannot exceed 367 days';
  end if;

  select jsonb_build_object(
    'date_from',
    start_date,

    'date_to',
    end_date,

    'summary',
    jsonb_build_object(
      'gross_revenue',
      coalesce(
        (
          select sum(o.total_amount)
          from public.orders o
          where o.status = 'completed'
            and o.created_at::date between start_date and end_date
        ),
        0
      ),

      'completed_orders',
      coalesce(
        (
          select count(*)
          from public.orders o
          where o.status = 'completed'
            and o.created_at::date between start_date and end_date
        ),
        0
      ),

      'total_orders',
      coalesce(
        (
          select count(*)
          from public.orders o
          where o.created_at::date between start_date and end_date
        ),
        0
      ),

      'average_order_value',
      coalesce(
        (
          select avg(o.total_amount)
          from public.orders o
          where o.status = 'completed'
            and o.created_at::date between start_date and end_date
        ),
        0
      ),

      'new_customers',
      coalesce(
        (
          select count(*)
          from public.customers c
          where c.created_at::date between start_date and end_date
        ),
        0
      ),

      'reservations',
      coalesce(
        (
          select count(*)
          from public.reservations r
          where r.reservation_date between start_date and end_date
        ),
        0
      )
    ),

    'daily_sales',
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'date',
            calendar.report_day::date,

            'revenue',
            coalesce(sales.daily_revenue, 0),

            'orders',
            coalesce(sales.daily_order_count, 0)
          )
          order by calendar.report_day
        )
        from generate_series(
          start_date::timestamp,
          end_date::timestamp,
          interval '1 day'
        ) as calendar(report_day)

        left join (
          select
            o.created_at::date as report_date,
            sum(o.total_amount) as daily_revenue,
            count(*) as daily_order_count
          from public.orders o
          where o.status = 'completed'
            and o.created_at::date between start_date and end_date
          group by o.created_at::date
        ) as sales
          on sales.report_date = calendar.report_day::date
      ),
      '[]'::jsonb
    ),

    'orders_by_status',
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'status',
            status_report.order_status,

            'count',
            status_report.status_count
          )
          order by status_report.order_status
        )
        from (
          select
            o.status as order_status,
            count(*) as status_count
          from public.orders o
          where o.created_at::date between start_date and end_date
          group by o.status
        ) as status_report
      ),
      '[]'::jsonb
    ),

    'orders_by_type',
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'type',
            type_report.order_type,

            'count',
            type_report.type_count,

            'revenue',
            type_report.type_revenue
          )
          order by type_report.order_type
        )
        from (
          select
            o.order_type,
            count(*) as type_count,

            coalesce(
              sum(o.total_amount)
                filter (where o.status = 'completed'),
              0
            ) as type_revenue
          from public.orders o
          where o.created_at::date between start_date and end_date
          group by o.order_type
        ) as type_report
      ),
      '[]'::jsonb
    ),

    'payments',
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'method',
            payment_report.payment_method,

            'count',
            payment_report.payment_count,

            'revenue',
            payment_report.payment_revenue
          )
          order by payment_report.payment_method
        )
        from (
          select
            o.payment_method,
            count(*) as payment_count,

            coalesce(
              sum(o.total_amount)
                filter (where o.status = 'completed'),
              0
            ) as payment_revenue
          from public.orders o
          where o.created_at::date between start_date and end_date
          group by o.payment_method
        ) as payment_report
      ),
      '[]'::jsonb
    ),

    'top_items',
    coalesce(
      (
        select jsonb_agg(
          to_jsonb(item_report)
          order by
            item_report.quantity desc,
            item_report.revenue desc
        )
        from (
          select
            oi.item_name,
            sum(oi.quantity)::integer as quantity,
            sum(oi.total_price) as revenue
          from public.order_items oi
          inner join public.orders o
            on o.id = oi.order_id
          where o.status = 'completed'
            and o.created_at::date between start_date and end_date
          group by oi.item_name
          order by
            quantity desc,
            revenue desc
          limit 10
        ) as item_report
      ),
      '[]'::jsonb
    ),

    'top_customers',
    coalesce(
      (
        select jsonb_agg(
          to_jsonb(customer_report)
          order by
            customer_report.total_spent desc,
            customer_report.order_count desc
        )
        from (
          select
            c.id,
            c.full_name,
            c.phone,
            c.order_count,
            c.total_spent
          from public.customers c
          order by
            c.total_spent desc,
            c.order_count desc
          limit 10
        ) as customer_report
      ),
      '[]'::jsonb
    ),

    'customer_summary',
    jsonb_build_object(
      'total_customers',
      coalesce(
        (
          select count(*)
          from public.customers
        ),
        0
      ),

      'repeat_customers',
      coalesce(
        (
          select count(*)
          from public.customers c
          where c.order_count > 1
        ),
        0
      ),

      'blocked_customers',
      coalesce(
        (
          select count(*)
          from public.customers c
          where c.is_blocked = true
        ),
        0
      )
    ),

    'reservation_statuses',
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object(
            'status',
            reservation_report.reservation_status,

            'count',
            reservation_report.status_count
          )
          order by reservation_report.reservation_status
        )
        from (
          select
            r.status as reservation_status,
            count(*) as status_count
          from public.reservations r
          where r.reservation_date between start_date and end_date
          group by r.status
        ) as reservation_report
      ),
      '[]'::jsonb
    )
  )
  into result;

  return result;
end;
$$;

revoke all
on function public.get_restaurant_reports(date, date)
from public;

grant execute
on function public.get_restaurant_reports(date, date)
to authenticated;

commit;