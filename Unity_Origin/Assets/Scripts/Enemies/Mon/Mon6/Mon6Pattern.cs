using System.Collections;
using System.Collections.Generic;
using UnityEngine;

public class Mon6Pattern : MonoBehaviour
{
    [HideInInspector]
    public byte monCount;

    private int i;
    private float timer = 0f;

    private List<GameObject> upMon = new List<GameObject>();
    private List<GameObject> downMon = new List<GameObject>();
    private List<GameObject> leftMon = new List<GameObject>();
    private List<GameObject> rightMon = new List<GameObject>();
    private List<GameObject> bigUpMon = new List<GameObject>();
    private List<GameObject> bigDownMon = new List<GameObject>();
    private List<GameObject> bigLeftMon = new List<GameObject>();
    private List<GameObject> bigRightMon = new List<GameObject>();

    private void Awake()
    {
        ListSet(1, 'u');
        ListSet(1, 'd');
        ListSet(1, 'l');
        ListSet(1, 'r');

        ListSet(2, 'u');
        ListSet(2, 'd');
        ListSet(2, 'l');
        ListSet(2, 'r');
    }

    public void PatternSet(int num, char dir)
    {
        if (num == 2)
        {
            if (dir == 'u' || dir == 'd')
                monCount = 8;
            else if (dir == 'l' || dir == 'r')
                monCount = 7;
        }
        else if (dir == 'l' || dir == 'r')
            monCount = 14;
        else if (dir == 'u' || dir == 'd')
            monCount = 16;

        switch (num)
        {
            case 1:
            case 3:
                switch (dir)
                {
                    case 'u':
                        StartCoroutine(OnMove(num, dir, upMon));
                        break;
                    case 'd':
                        StartCoroutine(OnMove(num, dir, downMon));
                        break;
                    case 'l':
                        StartCoroutine(OnMove(num, dir, leftMon));
                        break;
                    case 'r':
                        StartCoroutine(OnMove(num, dir, rightMon));
                        break;
                }
                break;
            case 2:
                switch (dir)
                {
                    case 'u':
                        StartCoroutine(OnMove(num, dir, bigUpMon));
                        break;
                    case 'd':
                        StartCoroutine(OnMove(num, dir, bigDownMon));
                        break;
                    case 'l':
                        StartCoroutine(OnMove(num, dir, bigLeftMon));
                        break;
                    case 'r':
                        StartCoroutine(OnMove(num, dir, bigRightMon));
                        break;
                }
                break;
        }
    }

    private IEnumerator OnMove(int num, char dir, List<GameObject> list)
    {
        while (list.Count > 0)
        {
            while (timer > 0)
            {
                if (!Setting.set.onPause)
                    timer -= Time.deltaTime;

                yield return null;
            }

            PatternList(num, list);

            timer = Random.Range(0.5f, 1f);
        }

        timer = 0f;
        ListSet(num, dir);
    }

    private void PatternList(int num, List<GameObject> dir)
    {
        switch (num)
        {
            case 1: //Straight
                foreach (GameObject obj in dir)
                    obj.SetActive(true);

                dir.Clear();
                break;
            case 2: //Big
                i = Random.Range(0, dir.Count);
                dir[i].SetActive(true);
                dir.RemoveAt(i);
                break;
            case 3: //Bullet
                i = Random.Range(0, dir.Count);
                dir[i].SetActive(true);
                dir[i].GetComponent<Mon6Con>().pattern = true;
                dir.RemoveAt(i);
                break;
        }
    }

    private void ListSet(int num, char dir)
    {
        switch (num)
        {
            case 1:
            case 3:
                switch (dir)
                {
                    case 'u':
                        for (i = 0; i < transform.GetChild(0).childCount; ++i)
                            upMon.Add(transform.GetChild(0).GetChild(i).gameObject);
                        break;
                    case 'd':
                        for (i = 0; i < transform.GetChild(1).childCount; ++i)
                            downMon.Add(transform.GetChild(1).GetChild(i).gameObject);
                        break;
                    case 'l':
                        for (i = 0; i < transform.GetChild(2).childCount; ++i)
                            leftMon.Add(transform.GetChild(2).GetChild(i).gameObject);
                        break;
                    case 'r':
                        for (i = 0; i < transform.GetChild(3).childCount; ++i)
                            rightMon.Add(transform.GetChild(3).GetChild(i).gameObject);
                        break;
                }
                break;
            case 2:
                switch (dir)
                {
                    case 'u':
                        for (i = 0; i < transform.GetChild(4).childCount; ++i)
                            bigUpMon.Add(transform.GetChild(4).GetChild(i).gameObject);
                        break;
                    case 'd':
                        for (i = 0; i < transform.GetChild(5).childCount; ++i)
                            bigDownMon.Add(transform.GetChild(5).GetChild(i).gameObject);
                        break;
                    case 'l':
                        for (i = 0; i < transform.GetChild(6).childCount; ++i)
                            bigLeftMon.Add(transform.GetChild(6).GetChild(i).gameObject);
                        break;
                    case 'r':
                        for (i = 0; i < transform.GetChild(7).childCount; ++i)
                            bigRightMon.Add(transform.GetChild(7).GetChild(i).gameObject);
                        break;
                }
                break;
        }
    }
}
